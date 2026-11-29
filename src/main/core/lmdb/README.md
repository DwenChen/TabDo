# LMDB 数据库模块

基于 LMDB 实现的本地文档与附件数据库模块，兼容 TabDo / uTools 数据库 API 规范。

## 核心能力

- **同步与异步双模式**：提供 `syncApi.ts` 与 `promiseApi.ts` 两套等价接口。
- **ACID 事务与版本控制**：完整事务支持，自动管理文档版本号 `_rev`。
- **二进制附件支持**：支持独立存储二进制附件（单文档上限 1 MB，单附件上限 10 MB）。

## 目录结构

```text
lmdb/
├── index.ts          # 主数据库类
├── lmdbInstance.ts   # 单例实例
├── types.ts          # TypeScript 类型定义
├── syncApi.ts        # 同步 API 实现
├── promiseApi.ts     # Promise API 实现
├── utils.ts          # 工具函数
└── README.md         # 本文件
```

## 接口说明

### 同步 API（`db`）与 Promise API（`db.promises`）

所有同步接口均通过 `db.promises` 提供同名异步版本：

- `put(doc)` / `bulkDocs(docs)`：创建或更新文档（更新时需传入当前 `_rev`）。
- `get(id)` / `allDocs(prefixOrIds?)`：按主键或前缀/ID 数组读取文档。
- `remove(docOrId)`：永久删除文档。
- `postAttachment(id, buffer, type)` / `getAttachment(id)` / `getAttachmentType(id)`：写入或读取不可变二进制附件（替换需先删除再创建）。

### 核心类型

```typescript
interface DbDoc {
  _id: string
  _rev?: string
  [key: string]: any
}

interface DbResult {
  id: string
  rev?: string
  ok?: boolean
  error?: boolean
  name?: string
  message?: string
}
```

## 约束与数据保护

- 控制单文档体积不超过 1 MB，大体积二进制内容改用附件接口（上限 10 MB）；批量写入优先使用 `bulkDocs`，前缀筛选优先使用 `allDocs(prefix)`。
- 删除操作为永久删除，不会自动进入回收站。
- **禁止在应用运行期间直接复制 `userData/lmdb` 目录**：完整备份、恢复与数据目录迁移必须在应用完全退出后通过宿主离线工作进程并逐文件校验 SHA-256 执行，详见 [数据备份与迁移](../../../../docs/specs/backup-and-migration.md)。

## 许可证

MIT
