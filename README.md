````markdown
# ToyChestWEHA — Shopify Remix App

This is a Shopify app built with [Remix](https://remix.run/) using the [Shopify CLI](https://shopify.dev/docs/apps/tools/cli).  
Follow the steps below to set up and run the app in your development environment.  

---

## 📋 Prerequisites

Before running the app, ensure you have the following installed:

- **Node.js** (LTS version recommended, v18+ works best)  
- **Shopify CLI** (install globally):  
  ```bash
  npm install -g @shopify/cli@latest
````

* A **Shopify Partner account** and a **development store**

---

## 🚀 Getting Started

1. **Clone the repository**

   ```bash
   git clone https://gitlab.com/vinayt/toychestweha.git
   cd toychestweha
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

---

## ▶️ Running the App

Start the development server with:

```bash
shopify app dev
```

This command opens a tunnel and makes your app available to your development store.

---

## 🔧 One-Time Setup

When you first run `shopify app dev`, the CLI will guide you through setup. You’ll see two options:

### Option A: Create a New App

* Enter an app name
* Select a development store
* Click of the generated Preview URL, It will prompt you to install the app
* Make sure the access scopes mentioned in the toml file are present in Shopify Partner > created_app > Api Access > Scopes

### Option B: Connect to an Existing App

* Select your app from the list in your Partner Dashboard
* If the app already exists in a `.toml` file, select it
* If not, create a new `.toml` file for this app
* Select your store
* Install the app

---

## 🔄 Future Runs

Once linked via a `.toml` file, simply run:

```bash
shopify app dev
```

## ALTERNATE APPROACH
* Create an app manually in shopify partner
* Replace the clientId, appName and appHandle in the toml file of the app
* Run the app with 'shopify app dev'

---

## 📂 Project Structure (Typical)

```text
.
├── .env.example               # Example environment variables
├── app/                       # Remix application files
│   ├── root.tsx
│   ├── routes/
│   └── components/
├── shopify.app.toml           # Shopify CLI config file
├── remix.config.js            # Remix configuration
├── package.json               # Dependencies
└── ...
```

---

## ❓ Troubleshooting

* **Port conflicts**:
  If port `3000` is busy, run with a custom port:

  ```bash
  SHOPIFY_PORT=3001 shopify app dev
  ```

* **Auth errors**:
  Double-check `.env` values match your app’s settings in the Partner Dashboard.

* **CLI issues**:
  Reinstall the Shopify CLI if needed:

  ```bash
  npm uninstall -g @shopify/cli
  npm install -g @shopify/cli@latest
  ```

---

## 📚 Resources

* [Remix Documentation](https://remix.run/docs)
* [Shopify CLI Docs](https://shopify.dev/docs/apps/tools/cli)
* [Shopify Apps Getting Started](https://shopify.dev/docs/apps/getting-started)

```

✨ This version:  
- Fixes broken code block syntax.  
- Uses consistent `-` lists instead of mixed `*` and `-`.  
- Keeps sections visually separated with `---`.  
- Adds a **Troubleshooting** header back (it was floating in your draft).  

Do you also want me to **add GitLab CI/CD instructions** (so the app auto-deploys) in this same README, or keep it just for local dev?
```
