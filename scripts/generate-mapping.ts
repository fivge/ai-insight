import * as fs from "node:fs";
import * as path from "node:path";

const SCHEMA_FILE_PATH = path.resolve(
	process.cwd(),
	"./src/db/schema/auth-schema.ts",
);

function generateBetterAuthMapping() {
	const code = fs.readFileSync(SCHEMA_FILE_PATH, "utf-8");

	// 按照 'export const ' 分割代码块，方便逐个解析表
	const sections = code.split("export const ");
	const authConfig: Record<string, unknown> = {};

	for (const section of sections) {
		// 匹配表定义: tableName = sqliteTable("db_name"
		const tableMatch = section.match(
			/^(\w+)\s*=\s*sqliteTable\([\s\n]*"([^"]+)"/,
		);
		if (!tableMatch) continue;

		const configKey = tableMatch[1]; // 例如 'user', 'session'
		const modelName = tableMatch[2]; // 数据库真实表名
		const fields: Record<string, string> = {};

		// 匹配字段定义: camelCase: type("snake_case"
		// 这个正则会精准抓取类似 emailVerified: integer("email_verified" 的结构
		const fieldRegex = /^\s*(\w+):\s*\w+\(\s*"([^"]+)"/gm;
		let fieldMatch = fieldRegex.exec(section);

		while (fieldMatch !== null) {
			const camelCaseName = fieldMatch[1];
			const snakeCaseName = fieldMatch[2];

			// 只有当驼峰名和下划线名不同时，才需要写入映射
			if (camelCaseName !== snakeCaseName) {
				fields[camelCaseName] = snakeCaseName;
			}
			fieldMatch = fieldRegex.exec(section);
		}

		authConfig[configKey] = {
			modelName,
			fields,
		};
	}

	// 打印生成的配置
	console.log("=== 请将以下代码复制到 Better Auth 配置中 ===\n");

	// 将 JSON 格式化为更像 JS 代码的字符串
	const configString = JSON.stringify(authConfig, null, 2).replace(
		/"([^"]+)":/g,
		"$1:",
	); // 去掉键名两侧的引号，看起来更像原生 TS

	console.log(configString);
}

generateBetterAuthMapping();
