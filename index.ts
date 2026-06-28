import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Api, AssistantMessage, Model, TextContent, ToolCall } from "@earendil-works/pi-ai";
import { completeSimple } from "@earendil-works/pi-ai";
import { getAgentDir, type ContextEvent, type ExtensionAPI, type ExtensionContext } from "@earendil-works/pi-coding-agent";

const CONFIG_ENTRY_TYPE = "pi-prompt-translate-config";
const STATE_ENTRY_TYPE = "pi-prompt-translate-state";
const FINAL_TRANSLATION_ENTRY_TYPE = "pi-prompt-translate-final-translation";

type TranslateModelSetting = "current" | "default" | `${string}/${string}`;

type TranslateConfig = {
	enabled: boolean;
	targetLanguage: string;
	translateModel: TranslateModelSetting;
	debug: boolean;
};

type PendingTranslation = {
	turnIndex?: number;
	targetLanguage: string;
};

type FinalTranslationRecord = {
	at: string;
	targetLanguage: string;
	english: string;
	translated: string;
	translateModel: TranslateModelSetting;
};

type ModelWithAuth = {
	model: Model<Api>;
	apiKey?: string;
	headers?: Record<string, string>;
	env?: Record<string, string>;
};

const DEFAULT_CONFIG: TranslateConfig = {
	enabled: true,
	targetLanguage: "Korean",
	translateModel: "current",
	debug: false,
};

const ENGLISH_ONLY_AGENT_INSTRUCTION = [
	"pi-prompt-translate is active for this turn.",
	"The user's original prompt may have been translated into English before this request reached you.",
	"Do all actual work, tool-use planning, tool call arguments, intermediate assistant messages, and final assistant answer in English.",
	"Do not answer in the user's original language or the configured target language during the agent run.",
	"The extension will translate only the final English work briefing/final answer after the turn is complete.",
].join("\n");

let config: TranslateConfig = { ...DEFAULT_CONFIG };
let pending: PendingTranslation | undefined;
let finalTranslationByDisplayedText = new Map<string, string>();

function getText(message: AssistantMessage): string {
	return message.content
		.filter((part): part is TextContent => part.type === "text")
		.map((part) => part.text)
		.join("");
}

function hasToolCall(message: AssistantMessage): boolean {
	return message.content.some((part): part is ToolCall => part.type === "toolCall");
}

function withSingleText(message: AssistantMessage, text: string): AssistantMessage {
	const nextContent = message.content.filter((part) => part.type !== "text");
	return {
		...message,
		content: [...nextContent, { type: "text", text }],
	};
}

function normalizeLanguage(input: string): string {
	const value = input.trim().toLowerCase();
	const aliases: Record<string, string> = {
		ar: "Arabic",
		arabic: "Arabic",
		아랍어: "Arabic",
		العربية: "Arabic",
		cn: "Chinese",
		chinese: "Chinese",
		zh: "Chinese",
		zhcn: "Chinese",
		"zh-cn": "Chinese",
		중국어: "Chinese",
		中文: "Chinese",
		de: "German",
		deu: "German",
		german: "German",
		독일어: "German",
		deutsch: "German",
		en: "English",
		eng: "English",
		english: "English",
		영어: "English",
		es: "Spanish",
		esp: "Spanish",
		spanish: "Spanish",
		스페인어: "Spanish",
		español: "Spanish",
		fr: "French",
		fra: "French",
		fre: "French",
		french: "French",
		프랑스어: "French",
		français: "French",
		hi: "Hindi",
		hin: "Hindi",
		hindi: "Hindi",
		힌디어: "Hindi",
		हिन्दी: "Hindi",
		id: "Indonesian",
		ind: "Indonesian",
		indonesian: "Indonesian",
		인도네시아어: "Indonesian",
		"bahasa indonesia": "Indonesian",
		it: "Italian",
		ita: "Italian",
		italian: "Italian",
		이탈리아어: "Italian",
		italiano: "Italian",
		ja: "Japanese",
		jp: "Japanese",
		japanese: "Japanese",
		일본어: "Japanese",
		日本語: "Japanese",
		ko: "Korean",
		kor: "Korean",
		korean: "Korean",
		한국어: "Korean",
		한글: "Korean",
		nl: "Dutch",
		dut: "Dutch",
		nld: "Dutch",
		dutch: "Dutch",
		네덜란드어: "Dutch",
		nederlands: "Dutch",
		pl: "Polish",
		pol: "Polish",
		polish: "Polish",
		폴란드어: "Polish",
		polski: "Polish",
		pt: "Portuguese",
		por: "Portuguese",
		portuguese: "Portuguese",
		포르투갈어: "Portuguese",
		português: "Portuguese",
		ru: "Russian",
		rus: "Russian",
		russian: "Russian",
		러시아어: "Russian",
		русский: "Russian",
		th: "Thai",
		tha: "Thai",
		thai: "Thai",
		태국어: "Thai",
		ไทย: "Thai",
		tr: "Turkish",
		tur: "Turkish",
		turkish: "Turkish",
		터키어: "Turkish",
		türkçe: "Turkish",
		vi: "Vietnamese",
		vie: "Vietnamese",
		vietnamese: "Vietnamese",
		베트남어: "Vietnamese",
		"tiếng việt": "Vietnamese",
	};
	return aliases[value] ?? input.trim();
}

function normalizeConfig(value: Partial<TranslateConfig>): TranslateConfig {
	return {
		...DEFAULT_CONFIG,
		...value,
		translateModel: value.translateModel ?? DEFAULT_CONFIG.translateModel,
		debug: value.debug ?? DEFAULT_CONFIG.debug,
	};
}

function extractLatestConfig(ctx: ExtensionContext): TranslateConfig {
	let latest = { ...DEFAULT_CONFIG };
	for (const entry of ctx.sessionManager.getEntries()) {
		if (entry.type === "custom" && entry.customType === CONFIG_ENTRY_TYPE && entry.data && typeof entry.data === "object") {
			latest = normalizeConfig({ ...latest, ...(entry.data as Partial<TranslateConfig>) });
		}
	}
	return latest;
}

function rebuildFinalTranslationMap(ctx: ExtensionContext) {
	const next = new Map<string, string>();
	for (const entry of ctx.sessionManager.getEntries()) {
		if (entry.type !== "custom" || entry.customType !== FINAL_TRANSLATION_ENTRY_TYPE || !entry.data || typeof entry.data !== "object") {
			continue;
		}
		const record = entry.data as Partial<FinalTranslationRecord>;
		if (typeof record.translated === "string" && typeof record.english === "string") {
			next.set(record.translated, record.english);
		}
	}
	finalTranslationByDisplayedText = next;
}

function persistConfig(pi: ExtensionAPI) {
	pi.appendEntry(CONFIG_ENTRY_TYPE, config);
}

function rememberFinalTranslation(pi: ExtensionAPI, record: FinalTranslationRecord) {
	finalTranslationByDisplayedText.set(record.translated, record.english);
	pi.appendEntry(FINAL_TRANSLATION_ENTRY_TYPE, record);
}

function replaceDisplayedAssistantTextWithEnglish(message: ContextEvent["messages"][number]): ContextEvent["messages"][number] {
	if (message.role !== "assistant") return message;
	let changed = false;
	const content = message.content.map((part) => {
		if (part.type !== "text") return part;
		const english = finalTranslationByDisplayedText.get(part.text.trim());
		if (!english) return part;
		changed = true;
		return { ...part, text: english };
	});
	return changed ? { ...message, content } : message;
}

function appendEnglishOnlyInstruction(systemPrompt: string): string {
	if (systemPrompt.includes(ENGLISH_ONLY_AGENT_INSTRUCTION)) return systemPrompt;
	return `${systemPrompt}\n\n${ENGLISH_ONLY_AGENT_INSTRUCTION}`;
}

function readDefaultModel(): { provider?: string; model?: string } {
	try {
		const settings = JSON.parse(readFileSync(join(getAgentDir(), "settings.json"), "utf8")) as {
			defaultProvider?: string;
			defaultModel?: string;
		};
		return { provider: settings.defaultProvider, model: settings.defaultModel };
	} catch {
		return {};
	}
}

function modelLabel(model: Model<Api> | undefined): string {
	return model ? `${model.provider}/${model.id}` : "none";
}

async function resolveConfiguredModel(ctx: ExtensionContext): Promise<Model<Api>> {
	if (config.translateModel === "current") {
		const model = ctx.model as Model<Api> | undefined;
		if (!model) throw new Error("No active model is selected.");
		return model;
	}

	if (config.translateModel === "default") {
		const { provider, model } = readDefaultModel();
		if (!provider || !model) throw new Error("defaultProvider/defaultModel is not configured in pi settings.");
		const found = ctx.modelRegistry.find(provider, model) as Model<Api> | undefined;
		if (!found) throw new Error(`Default model not found: ${provider}/${model}`);
		return found;
	}

	const slash = config.translateModel.indexOf("/");
	const provider = config.translateModel.slice(0, slash);
	const modelId = config.translateModel.slice(slash + 1);
	const found = ctx.modelRegistry.find(provider, modelId) as Model<Api> | undefined;
	if (!found) throw new Error(`Translation model not found: ${config.translateModel}`);
	return found;
}

async function getModelAndAuth(ctx: ExtensionContext): Promise<ModelWithAuth> {
	const model = await resolveConfiguredModel(ctx);
	const auth = await ctx.modelRegistry.getApiKeyAndHeaders(model);
	if (!auth.ok) throw new Error(auth.error);
	return { model, apiKey: auth.apiKey, headers: auth.headers, env: auth.env };
}

function debug(ctx: ExtensionContext, message: string) {
	if (config.debug && ctx.hasUI) ctx.ui.notify(`[prompt-translate] ${message}`, "info");
}

async function translate(ctx: ExtensionContext, text: string, targetLanguage: string, purpose: "prompt" | "answer"): Promise<string> {
	const { model, apiKey, headers, env } = await getModelAndAuth(ctx);
	debug(ctx, `${purpose} translation with ${modelLabel(model)}`);

	const systemPrompt =
		purpose === "prompt"
			? [
					"You are a translation engine for a coding agent.",
					"Translate the user's message to English only.",
					"Preserve code blocks, file paths, command names, markdown, placeholders, JSON, XML-like tags, and technical terms exactly when appropriate.",
					"Return only the translated message. Do not explain.",
				].join("\n")
			: [
					"You are a translation engine for a coding agent.",
					`Translate the assistant's final work briefing/final answer to ${targetLanguage}.`,
					"Preserve code blocks, file paths, command names, markdown, JSON, XML-like tags, machine-readable sections, and technical terms exactly when appropriate.",
					"Return only the translated answer. Do not explain.",
				].join("\n");

	const response = await completeSimple(
		model,
		{
			systemPrompt,
			messages: [{ role: "user", content: text, timestamp: Date.now() }],
			tools: undefined,
		},
		{
			apiKey,
			headers,
			env,
			maxTokens: Math.max(1024, Math.min(model.maxTokens ?? 4096, 8192)),
			signal: ctx.signal,
		}
	);

	if (response.stopReason === "error" || response.stopReason === "aborted") {
		throw new Error(response.errorMessage ?? `Translation failed: ${response.stopReason}`);
	}
	return getText(response).trim();
}

function parseModelSetting(raw: string): TranslateModelSetting | undefined {
	const value = raw.trim();
	if (value === "current" || value === "default") return value;
	if (/^[^\s/]+\/.+$/.test(value)) return value as `${string}/${string}`;
	return undefined;
}

async function statusText(ctx: ExtensionContext): Promise<string> {
	let configuredModel = config.translateModel;
	let resolved = "unavailable";
	try {
		resolved = modelLabel(await resolveConfiguredModel(ctx));
	} catch (error) {
		resolved = `error: ${error instanceof Error ? error.message : String(error)}`;
	}
	return [
		`prompt-translate: ${config.enabled ? "on" : "off"}`,
		`target=${config.targetLanguage}`,
		`translateModel=${configuredModel}`,
		`resolvedTranslateModel=${resolved}`,
		`currentModel=${modelLabel(ctx.model as Model<Api> | undefined)}`,
		`debug=${config.debug ? "on" : "off"}`,
	].join(", ");
}

export default function (pi: ExtensionAPI) {
	pi.on("session_start", (_event, ctx) => {
		config = extractLatestConfig(ctx);
		rebuildFinalTranslationMap(ctx);
		if (ctx.hasUI) {
			ctx.ui.notify(
				`pi-prompt-translate ${config.enabled ? "enabled" : "disabled"} (target: ${config.targetLanguage}, model: ${config.translateModel})`,
				"info"
			);
		}
	});

	pi.registerCommand("prompt-translate", {
		description: "Translate prompts to English, then translate final replies back to the configured language.",
		handler: async (args, ctx) => {
			const [subcommand, ...rest] = args.trim().split(/\s+/).filter(Boolean);
			if (!subcommand || subcommand === "status") {
				ctx.ui.notify(await statusText(ctx), "info");
				return;
			}
			if (subcommand === "on" || subcommand === "enable") {
				config.enabled = true;
				persistConfig(pi);
				ctx.ui.notify(`prompt-translate enabled (target: ${config.targetLanguage})`, "info");
				return;
			}
			if (subcommand === "off" || subcommand === "disable") {
				config.enabled = false;
				pending = undefined;
				persistConfig(pi);
				ctx.ui.notify("prompt-translate disabled", "info");
				return;
			}
			if (subcommand === "lang" || subcommand === "language" || subcommand === "target") {
				const language = normalizeLanguage(rest.join(" "));
				if (!language) {
					ctx.ui.notify("Usage: /prompt-translate lang <language>", "warning");
					return;
				}
				config.targetLanguage = language;
				persistConfig(pi);
				ctx.ui.notify(`prompt-translate target language set to ${language}`, "info");
				return;
			}
			if (subcommand === "model") {
				const modelSetting = parseModelSetting(rest.join(" "));
				if (!modelSetting) {
					ctx.ui.notify("Usage: /prompt-translate model current|default|<provider>/<model>", "warning");
					return;
				}
				config.translateModel = modelSetting;
				persistConfig(pi);
				ctx.ui.notify(`prompt-translate translation model set to ${modelSetting}`, "info");
				return;
			}
			if (subcommand === "debug") {
				const value = rest[0];
				if (value !== "on" && value !== "off") {
					ctx.ui.notify("Usage: /prompt-translate debug on|off", "warning");
					return;
				}
				config.debug = value === "on";
				persistConfig(pi);
				ctx.ui.notify(`prompt-translate debug ${value}`, "info");
				return;
			}
			if (subcommand === "reset") {
				config = { ...DEFAULT_CONFIG };
				pending = undefined;
				persistConfig(pi);
				ctx.ui.notify("prompt-translate settings reset", "info");
				return;
			}
			if (subcommand === "help") {
				ctx.ui.notify(
					"/prompt-translate on|off|status|lang <language>|model current|default|<provider>/<model>|debug on|off|reset",
					"info"
				);
				return;
			}
			ctx.ui.notify("Unknown command. Use: /prompt-translate help", "warning");
		},
	});

	pi.on("input", async (event, ctx) => {
		if (!config.enabled || event.source === "extension" || event.images?.length || event.text.trim().startsWith("/")) {
			return { action: "continue" };
		}

		try {
			if (ctx.hasUI) ctx.ui.notify("prompt-translate: translating prompt to English...", "info");
			const translated = await translate(ctx, event.text, "English", "prompt");
			pending = { targetLanguage: config.targetLanguage };
			pi.appendEntry(STATE_ENTRY_TYPE, {
				at: new Date().toISOString(),
				source: event.text,
				english: translated,
				targetLanguage: config.targetLanguage,
				translateModel: config.translateModel,
			});
			return { action: "transform", text: translated };
		} catch (error) {
			ctx.ui.notify(`prompt translation failed; continuing with original prompt: ${error instanceof Error ? error.message : String(error)}`, "error");
			return { action: "continue" };
		}
	});

	pi.on("before_agent_start", (event, ctx) => {
		if (!pending) return;
		debug(ctx, "forcing agent run language to English; final briefing will be translated after completion");
		return { systemPrompt: appendEnglishOnlyInstruction(event.systemPrompt) };
	});

	pi.on("context", (event) => {
		if (!config.enabled || finalTranslationByDisplayedText.size === 0) return;
		const messages = event.messages.map(replaceDisplayedAssistantTextWithEnglish);
		if (messages.some((message, index) => message !== event.messages[index])) return { messages };
	});

	pi.on("turn_start", (event) => {
		if (pending && pending.turnIndex === undefined) pending.turnIndex = event.turnIndex;
	});

	pi.on("message_end", async (event, ctx) => {
		if (!pending || event.message.role !== "assistant") return;
		// Do not translate tool-calling assistant messages. Keep the pending translation
		// request alive so the final work briefing after tool execution is translated.
		if (event.message.stopReason === "toolUse" || hasToolCall(event.message)) return;

		const finalText = getText(event.message);
		if (!finalText.trim()) return;

		const current = pending;
		pending = undefined;

		try {
			const translated = await translate(ctx, finalText, current.targetLanguage, "answer");
			rememberFinalTranslation(pi, {
				at: new Date().toISOString(),
				targetLanguage: current.targetLanguage,
				english: finalText.trim(),
				translated,
				translateModel: config.translateModel,
			});
			return { message: withSingleText(event.message, translated) };
		} catch (error) {
			ctx.ui.notify(`answer translation failed; keeping original answer: ${error instanceof Error ? error.message : String(error)}`, "error");
		}
	});
}
