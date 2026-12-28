import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "hifdz-juz-30",
		compatibilityDate: "2026-12-07",
		compatibilityFlags: [
			"nodejs_compat",
		],
		observability: {
			enabled: true,
		},
	},
});
