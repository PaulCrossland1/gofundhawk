# GoFundHawk.com.au

Minimal static site for `GoFundHawk.com.au` — centered clickable Hawk face linking to `https://donate.alp.org.au/page/donate`, deployed on **GitHub Pages**.

## Local Preview

```bash
npm run dev
# Open http://localhost:8788
```

## Namecheap DNS Records for GitHub Pages

In **Namecheap → Domain List → `gofundhawk.com.au` → Manage → Advanced DNS**, set:

| Type | Host | Value |
| --- | --- | --- |
| `A Record` | `@` | `185.199.108.153` |
| `A Record` | `@` | `185.199.109.153` |
| `A Record` | `@` | `185.199.110.153` |
| `A Record` | `@` | `185.199.111.153` |
| `CNAME Record` | `www` | `paulcrossland1.github.io` |
