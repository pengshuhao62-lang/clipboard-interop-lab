import type { UiLocale } from "./messages";

type MessageKey = keyof typeof translations["en-US"];
type LocalePreference = UiLocale | "auto";

const translations = {
  "en-US": {
    eyebrow: "Firefox test lab",
    appName: "Clipboard Interop Lab",
    languageLabel: "Language",
    clipboardWarningTitle: "System clipboard warning",
    clipboardWarningBody: "Tests temporarily replace the system clipboard with synthetic data. The original clipboard is not read or restored.",
    environmentTitle: "Environment",
    ready: "Ready",
    running: "Running",
    ordinaryPageNote: "The main results measure ordinary webpage behavior without extension clipboard privileges.",
    fixturesTitle: "Test fixtures",
    selectAll: "Select all",
    startSelected: "Test selected",
    startAll: "Start all tests",
    stop: "Stop",
    resultsTitle: "Results",
    clear: "Clear",
    exportJson: "Export JSON",
    exportMarkdown: "Export Markdown",
    footerNote: "Clipboard Interop Lab is an independent Firefox-first test project.",
    noFixtures: "No fixtures loaded.",
    selectedCount: "%s selected",
    passed: "Passed",
    contentLoss: "Content loss",
    formatChanged: "Format changed",
    permissionBlocked: "Permission blocked",
    automationFailed: "Automation failed",
    testError: "Test error",
    manualReview: "Manual review",
    noResults: "No results yet.",
    clearConfirm: "Clear the current test results?",
    startConfirm: "This test will temporarily replace the system clipboard with synthetic test data. Do not keep important content in the clipboard before starting. The original clipboard is not read or restored.",
    testPageOpened: "Test page opened. Follow the test controls there.",
    runComplete: "Run complete",
    runCancelled: "Run cancelled",
    details: "%s difference(s)",
    category: "Category: %s",
    apiMode: "Clipboard API",
    keyboardMode: "Command+C / Command+V"
  },
  "zh-CN": {
    eyebrow: "Firefox 测试实验室",
    appName: "剪贴板互操作实验室",
    languageLabel: "语言",
    clipboardWarningTitle: "系统剪贴板提醒",
    clipboardWarningBody: "测试会临时用虚构数据替换系统剪贴板。不会读取或恢复原剪贴板内容。",
    environmentTitle: "测试环境",
    ready: "准备就绪",
    running: "测试中",
    ordinaryPageNote: "主要结果测试普通网页行为，不使用扩展剪贴板特权。",
    fixturesTitle: "测试样本",
    selectAll: "全选",
    startSelected: "测试选中项",
    startAll: "开始全部测试",
    stop: "停止",
    resultsTitle: "测试结果",
    clear: "清除",
    exportJson: "导出 JSON",
    exportMarkdown: "导出 Markdown",
    footerNote: "剪贴板互操作实验室是独立的 Firefox 优先测试项目。",
    noFixtures: "没有加载测试样本。",
    selectedCount: "已选择 %s 项",
    passed: "通过",
    contentLoss: "内容丢失",
    formatChanged: "格式变化",
    permissionBlocked: "权限被阻止",
    automationFailed: "自动化失败",
    testError: "测试错误",
    manualReview: "需要人工复核",
    noResults: "还没有测试结果。",
    clearConfirm: "清除当前测试结果吗？",
    startConfirm: "测试会临时用虚构数据替换系统剪贴板。开始前请不要在剪贴板中保留重要内容。不会读取或恢复原剪贴板内容。",
    testPageOpened: "测试页面已打开，请在页面中执行测试控件。",
    runComplete: "测试完成",
    runCancelled: "测试已取消",
    details: "%s 个差异",
    category: "类别：%s",
    apiMode: "Clipboard API",
    keyboardMode: "Command+C / Command+V"
  }
} as const;

export function localeFromBrowser(): UiLocale {
  return (navigator.language || "en-US").toLowerCase().startsWith("zh") ? "zh-CN" : "en-US";
}

export function resolveLocale(preference: LocalePreference): UiLocale {
  return preference === "auto" ? localeFromBrowser() : preference;
}

export function translate(locale: UiLocale, key: MessageKey, ...params: Array<string | number>): string {
  let value: string = translations[locale][key] ?? translations["en-US"][key];
  params.forEach((param) => { value = value.replace("%s", String(param)); });
  return value;
}

export type { LocalePreference, MessageKey };
