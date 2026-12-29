local root = vim.fs.dirname(vim.fs.abspath(debug.getinfo(1, "S").source:sub(2)))

vim.lsp.config("tsc", {
  cmd = { root .. "/node_modules/.bin/tsc", "--lsp", "--stdio" },
  filetypes = { "typescript", "typescriptreact" },
  root_dir = function(bufnr, on_dir)
    if vim.fs.root(bufnr, "pnpm-workspace.yaml") == root then
      on_dir(root)
    end
  end,
})

vim.lsp.enable("tsc")
