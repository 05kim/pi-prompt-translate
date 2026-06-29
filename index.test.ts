import { describe, expect, test, beforeEach, vi } from "vitest";

vi.mock("@earendil-works/pi-ai", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@earendil-works/pi-ai")>();
	return {
		...actual,
		completeSimple: vi.fn(),
	};
});

import promptTranslateExtension, { __test } from "./index.ts";
import { completeSimple, type AssistantMessage } from "@earendil-works/pi-ai";

type MockContext = {
	sessionManager: {
		getEntries(): unknown[];
	};
};

type MockPi = {
	entries: Array<{ customType: string; data: unknown }>;
	appendEntry(customType: string, data: unknown): void;
};

type MockExtensionPi = MockPi & {
	handlers: Record<string, (event: any, ctx: any) => unknown>;
	commands: Record<string, { handler: (args: string, ctx: any) => unknown }>;
	on(event: string, handler: (event: any, ctx: any) => unknown): void;
	registerCommand(name: string, command: { handler: (args: string, ctx: any) => unknown }): void;
};

function createAssistantMessage(content: AssistantMessage["content"]): AssistantMessage {
	return {
		role: "assistant",
		content,
		api: "openai-responses",
		provider: "openai",
		model: "test-model",
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
		},
		stopReason: "stop",
		timestamp: 0,
	};
}

function createMockContext(entries: unknown[]): MockContext {
	return {
		sessionManager: {
			getEntries: () => entries,
		},
	};
}

function createMockPi(): MockPi {
	return {
		entries: [],
		appendEntry(customType, data) {
			this.entries.push({ customType, data });
		},
	};
}

function createMockExtensionPi(): MockExtensionPi {
	return {
		entries: [],
		handlers: {},
		commands: {},
		appendEntry(customType, data) {
			this.entries.push({ customType, data });
		},
		on(event, handler) {
			this.handlers[event] = handler;
		},
		registerCommand(name, command) {
			this.commands[name] = command;
		},
	};
}

function createMockExtensionContext(entries: unknown[] = [], translatedPrompt = "Translated prompt") {
	const notifications: Array<{ message: string; level: string }> = [];
	const completeSimpleForPrompt = vi.fn(async () => createAssistantMessage([{ type: "text", text: translatedPrompt }]));
	return {
		notifications,
		completeSimpleForPrompt,
		ctx: {
			hasUI: true,
			ui: {
				notify(message: string, level: string) {
					notifications.push({ message, level });
				},
			},
			model: { provider: "mock", id: "prompt-model", maxTokens: 4096 },
			modelRegistry: {
				async getApiKeyAndHeaders() {
					return { ok: true, apiKey: "test-key", headers: {}, env: {} };
				},
				find(provider: string, id: string) {
					return { provider, id, maxTokens: 4096 };
				},
			},
			signal: undefined,
			sessionManager: {
				getEntries: () => entries,
				getSessionId: () => "test-session",
			},
			completeSimple: completeSimpleForPrompt,
		},
	};
}

beforeEach(() => {
	__test.resetState();
	vi.clearAllMocks();
});

describe("normalizeLanguage", () => {
	test("normalizes supported aliases", () => {
		expect(__test.normalizeLanguage("ko")).toBe("Korean");
		expect(__test.normalizeLanguage("日本語")).toBe("Japanese");
		expect(__test.normalizeLanguage("zh-CN")).toBe("Chinese");
		expect(__test.normalizeLanguage("español")).toBe("Spanish");
		expect(__test.normalizeLanguage("français")).toBe("French");
		expect(__test.normalizeLanguage("Deutsch")).toBe("German");
		expect(__test.normalizeLanguage("tiếng việt")).toBe("Vietnamese");
		expect(__test.normalizeLanguage("العربية")).toBe("Arabic");
		expect(__test.normalizeLanguage("हिन्दी")).toBe("Hindi");
	});

	test("keeps unknown language names after trimming", () => {
		expect(__test.normalizeLanguage("  Klingon  ")).toBe("Klingon");
	});
});

describe("parseModelSetting", () => {
	test("accepts current, default, and provider/model", () => {
		expect(__test.parseModelSetting("current")).toBe("current");
		expect(__test.parseModelSetting(" default ")).toBe("default");
		expect(__test.parseModelSetting("openai/gpt-4.1-mini")).toBe("openai/gpt-4.1-mini");
	});

	test("rejects invalid model settings", () => {
		expect(__test.parseModelSetting("")).toBeUndefined();
		expect(__test.parseModelSetting("openai")).toBeUndefined();
		expect(__test.parseModelSetting("openai/")).toBeUndefined();
		expect(__test.parseModelSetting("open ai/model")).toBeUndefined();
	});
});

describe("assistant message helpers", () => {
	test("getText joins text parts and ignores non-text parts", () => {
		const message = createAssistantMessage([
			{ type: "text", text: "hello" },
			{ type: "toolCall", id: "1", name: "read", arguments: {} },
			{ type: "text", text: " world" },
		]);
		expect(__test.getText(message)).toBe("hello world");
	});

	test("withSingleText replaces text parts but keeps tool calls", () => {
		const message = createAssistantMessage([
			{ type: "text", text: "old" },
			{ type: "toolCall", id: "1", name: "read", arguments: {} },
		]);
		const next = __test.withSingleText(message, "new");
		expect(next.content).toEqual([
			{ type: "toolCall", id: "1", name: "read", arguments: {} },
			{ type: "text", text: "new" },
		]);
	});

	test("hasToolCall detects tool calls", () => {
		expect(__test.hasToolCall(createAssistantMessage([{ type: "text", text: "no tools" }]))).toBe(false);
		expect(__test.hasToolCall(createAssistantMessage([{ type: "toolCall", id: "1", name: "read", arguments: {} }]))).toBe(true);
	});
});

describe("English-only instruction", () => {
	test("appends the instruction once", () => {
		const first = __test.appendEnglishOnlyInstruction("base prompt");
		expect(first).toContain("base prompt");
		expect(first).toContain(__test.ENGLISH_ONLY_AGENT_INSTRUCTION);
		expect(__test.appendEnglishOnlyInstruction(first)).toBe(first);
	});

	test("states response translation mode explicitly", () => {
		expect(__test.buildEnglishOnlyInstruction(false)).toContain("Response translation is disabled");
		expect(__test.buildEnglishOnlyInstruction(false)).toContain("keep the final answer in English");
		expect(__test.buildEnglishOnlyInstruction(true)).toContain("Response translation is enabled");
	});

	test("updates an existing response translation instruction when mode changes", () => {
		const enabled = __test.appendEnglishOnlyInstruction("base prompt", true);
		const disabled = __test.appendEnglishOnlyInstruction(enabled, false);

		expect(disabled).toContain("Response translation is disabled");
		expect(disabled).not.toContain("Response translation is enabled");
	});
});

describe("extension event flow", () => {
	test("translates normal input and injects English-only instructions before the agent starts", async () => {
		const pi = createMockExtensionPi();
		const { ctx, completeSimpleForPrompt } = createMockExtensionContext([], "List the files.");
		promptTranslateExtension(pi as never);

		pi.handlers.session_start({}, ctx);
		const inputResult = await pi.handlers.input({ text: "파일 목록을 보여줘", source: "user" }, ctx);

		expect(inputResult).toEqual({ action: "transform", text: "List the files." });
		expect(completeSimpleForPrompt).toHaveBeenCalledTimes(1);
		expect(pi.entries).toHaveLength(1);
		expect(pi.entries[0].customType).toBe(__test.STATE_ENTRY_TYPE);
		expect(pi.entries[0].data).toMatchObject({
			source: "파일 목록을 보여줘",
			english: "List the files.",
			targetLanguage: "Korean",
			translateModel: "current",
		});

		const beforeAgent = pi.handlers.before_agent_start({ systemPrompt: "base prompt" }, ctx);
		expect(beforeAgent).toEqual({
			systemPrompt: expect.stringContaining(__test.ENGLISH_ONLY_AGENT_INSTRUCTION),
		});
		expect((beforeAgent as { systemPrompt: string }).systemPrompt).toContain("Response translation is disabled");
	});

	test.each([
		{ name: "slash command", event: { text: "/help", source: "user" } },
		{ name: "extension-originated input", event: { text: "번역하지 마", source: "extension" } },
		{ name: "image prompt", event: { text: "이 이미지를 설명해줘", source: "user", images: [{ mediaType: "image/png", data: "abc" }] } },
	])("skips translation for $name", async ({ event }) => {
		const pi = createMockExtensionPi();
		const { ctx, completeSimpleForPrompt } = createMockExtensionContext([], "Should not be used");
		promptTranslateExtension(pi as never);

		pi.handlers.session_start({}, ctx);
		const result = await pi.handlers.input(event, ctx);

		expect(result).toEqual({ action: "continue" });
		expect(completeSimpleForPrompt).not.toHaveBeenCalled();
		expect(pi.entries).toEqual([]);
		expect(pi.handlers.before_agent_start({ systemPrompt: "base prompt" }, ctx)).toBeUndefined();
	});

	test("skips translation when input translation is disabled", async () => {
		const pi = createMockExtensionPi();
		const { ctx, completeSimpleForPrompt } = createMockExtensionContext(
			[{ type: "custom", customType: __test.CONFIG_ENTRY_TYPE, data: { enabled: false } }],
			"Should not be used"
		);
		promptTranslateExtension(pi as never);

		pi.handlers.session_start({}, ctx);
		const result = await pi.handlers.input({ text: "번역하지 마", source: "user" }, ctx);

		expect(result).toEqual({ action: "continue" });
		expect(completeSimpleForPrompt).not.toHaveBeenCalled();
		expect(pi.entries).toEqual([]);
		expect(pi.handlers.before_agent_start({ systemPrompt: "base prompt" }, ctx)).toBeUndefined();
	});

	test("message_end clears pending state without answer translation when responses are disabled", async () => {
		const pi = createMockExtensionPi();
		const { ctx } = createMockExtensionContext([], "Fix the bug.");
		promptTranslateExtension(pi as never);

		pi.handlers.session_start({}, ctx);
		await pi.handlers.input({ text: "버그를 고쳐줘", source: "user" }, ctx);
		const finalMessage = createAssistantMessage([{ type: "text", text: "Fixed the bug." }]);

		await expect(pi.handlers.message_end({ message: finalMessage }, ctx)).resolves.toBeUndefined();
		expect(completeSimple).not.toHaveBeenCalled();
		expect(pi.handlers.before_agent_start({ systemPrompt: "base prompt" }, ctx)).toBeUndefined();
	});

	test("keeps pending through tool-use messages and translates the later final answer when responses are enabled", async () => {
		vi.mocked(completeSimple).mockResolvedValueOnce(createAssistantMessage([{ type: "text", text: "완료했습니다." }]));
		const pi = createMockExtensionPi();
		const { ctx } = createMockExtensionContext(
			[{ type: "custom", customType: __test.CONFIG_ENTRY_TYPE, data: { translateResponses: true } }],
			"Inspect the repository."
		);
		promptTranslateExtension(pi as never);

		pi.handlers.session_start({}, ctx);
		await pi.handlers.input({ text: "저장소를 확인해줘", source: "user" }, ctx);

		const toolUseMessage = createAssistantMessage([
			{ type: "text", text: "I will inspect files." },
			{ type: "toolCall", id: "1", name: "list", arguments: {} },
		]);
		toolUseMessage.stopReason = "toolUse";
		expect(await pi.handlers.message_end({ message: toolUseMessage }, ctx)).toBeUndefined();
		expect(completeSimple).not.toHaveBeenCalled();

		const finalMessage = createAssistantMessage([{ type: "text", text: "The repository looks good." }]);
		const result = await pi.handlers.message_end({ message: finalMessage }, ctx);

		expect(completeSimple).toHaveBeenCalledTimes(1);
		expect(result).toEqual({
			message: expect.objectContaining({ content: [{ type: "text", text: "완료했습니다." }] }),
		});
		expect(pi.entries.at(-1)).toMatchObject({
			customType: __test.FINAL_TRANSLATION_ENTRY_TYPE,
			data: {
				targetLanguage: "Korean",
				english: "The repository looks good.",
				translated: "완료했습니다.",
				translateModel: "current",
			},
		});
	});
});

describe("translation safeguards", () => {
	test("protects action-like tagged blocks from final-answer translation", () => {
		const source = [
			"Done.",
			"<pi-autoprompt-next>",
			'[{"prompt":"Run tests","reason":"Verify changes"}]',
			"</pi-autoprompt-next>",
			'<action name="open" />',
		].join("\n");

		const protectedText = __test.protectFinalAnswerSegments(source);

		expect(protectedText.text).toContain("__PI_PROMPT_TRANSLATE_PROTECTED_0__");
		expect(protectedText.text).toContain("__PI_PROMPT_TRANSLATE_PROTECTED_1__");
		expect(protectedText.text).not.toContain("Run tests");
		expect(__test.restoreProtectedSegments("완료.\n__PI_PROMPT_TRANSLATE_PROTECTED_0__\n__PI_PROMPT_TRANSLATE_PROTECTED_1__", protectedText.segments)).toBe(
			[
				"완료.",
				"<pi-autoprompt-next>",
				'[{"prompt":"Run tests","reason":"Verify changes"}]',
				"</pi-autoprompt-next>",
				'<action name="open" />',
			].join("\n")
		);
	});

	test("uses a compact translation max-token budget", () => {
		const model = { maxTokens: 4096 };
		expect(__test.estimateTranslationMaxTokens(model as never, "short text")).toBeLessThan(1024);
		expect(__test.estimateTranslationMaxTokens(model as never, "x".repeat(10000))).toBe(4096);
	});

	test("omits volatile timestamps from translation-only messages", () => {
		const context = __test.createTranslationContext("translate", "hello");
		expect(context.messages).toEqual([{ role: "user", content: "hello" }]);
		expect("timestamp" in context.messages[0]).toBe(false);
	});
});

describe("configuration persistence helpers", () => {
	test("extractLatestConfig applies defaults and latest persisted custom entry", () => {
		const ctx = createMockContext([
			{ type: "custom", customType: __test.CONFIG_ENTRY_TYPE, data: { targetLanguage: "Japanese" } },
			{ type: "custom", customType: __test.CONFIG_ENTRY_TYPE, data: { enabled: false, debug: true } },
		]);

		expect(__test.extractLatestConfig(ctx as never)).toEqual({
			enabled: false,
			translateResponses: false,
			targetLanguage: "Japanese",
			translateModel: "current",
			debug: true,
		});
	});
});

describe("final answer context restoration", () => {
	test("rememberFinalTranslation persists display translation metadata", () => {
		const pi = createMockPi();
		const record = {
			at: "2026-01-01T00:00:00.000Z",
			targetLanguage: "Korean",
			english: "Final English answer.",
			translated: "최종 한국어 답변.",
			translateModel: "current" as const,
		};

		__test.rememberFinalTranslation(pi as never, record);

		expect(pi.entries).toEqual([{ customType: __test.FINAL_TRANSLATION_ENTRY_TYPE, data: record }]);
	});

	test("rebuildFinalTranslationMap restores translated assistant text to English for LLM context", () => {
		const ctx = createMockContext([
			{
				type: "custom",
				customType: __test.FINAL_TRANSLATION_ENTRY_TYPE,
				data: {
					at: "2026-01-01T00:00:00.000Z",
					targetLanguage: "Korean",
					english: "Final English answer.",
					translated: "최종 한국어 답변.",
					translateModel: "current",
				},
			},
		]);
		__test.rebuildFinalTranslationMap(ctx as never);

		const displayed = createAssistantMessage([{ type: "text", text: "최종 한국어 답변." }]);
		const restored = __test.replaceDisplayedAssistantTextWithEnglish(displayed);

		expect(restored).not.toBe(displayed);
		expect((restored as AssistantMessage).content).toEqual([{ type: "text", text: "Final English answer." }]);
	});

	test("does not alter non-assistant messages or unknown assistant text", () => {
		const userMessage = {
			role: "user" as const,
			content: [{ type: "text" as const, text: "최종 한국어 답변." }],
			timestamp: 0,
		};
		const assistant = createAssistantMessage([{ type: "text", text: "unrecorded" }]);

		expect(__test.replaceDisplayedAssistantTextWithEnglish(userMessage as never)).toBe(userMessage);
		expect(__test.replaceDisplayedAssistantTextWithEnglish(assistant)).toBe(assistant);
	});
});
