# i18n-lang-diff

A minimalist, single-page companion app for developers working with i18n locale JSON files. Upload a source and target locale, translate values in a clean side-by-side UI, and export the updated file — all without ever touching JSON syntax.

**100% client-side.** Your files never leave your browser. No data is sent to any server, logged, or stored.

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Lint & format
pnpm lint
pnpm format

# Create a bump file for a change (part of your PR)
pnpm bumpy add

# Release (on main — bumps version, updates changelog, creates git tag)
pnpm release
```

## License

**i18n-lang-diff** is open source under the [MIT License](LICENSE).

## Contributing

Contributions are welcome. Fork and create a PR. Keep things focused — one change per PR is easiest to review.

This project uses [Bumpy](https://bumpy.varlock.dev) for versioning. Create a bump file with your PR so the changelog stays accurate.

## Why Build This?

After translating my site I needed a simple UI for my translator to use. Just a clean, minimal focused UI with th ability to export the finished `.json` file.
