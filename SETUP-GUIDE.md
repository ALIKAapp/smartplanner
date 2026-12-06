# SmartPlanner: turn on the live database

SmartPlanner works straight away in **demo mode**, where data stays on one device. To let your whole committee log in from their own phones and see the same live data, connect it to **Firebase**, Google's free database service. Everything is done by clicking on websites. You don't need to type any commands.

It takes about 15 minutes, and you only do it once.

---

## Step 1: Create a Firebase project

1. Go to **https://console.firebase.google.com** and sign in with your Google account.
2. Click **Create a project** (or **Add project**).
3. Name it `smartplanner` and click **Continue**.
4. Turn **Google Analytics** off (you don't need it), then click **Create project**.
5. When it's ready, click **Continue**.

## Step 2: Turn on email login

1. In the left menu, open **Build → Authentication** and click **Get started**.
2. Under **Sign-in method**, click **Email/Password**.
3. Switch on the first toggle (**Email/Password**) and click **Save**.

## Step 3: Create the database

1. In the left menu, open **Build → Firestore Database** and click **Create database**.
2. For location, choose **eur3 (Europe)**. It's the closest region to Tanzania. Click **Next**.
3. Choose **Start in production mode** and click **Create**.

## Step 4: Add the security rules

These rules make sure only members of a committee can see that committee's data.

1. In Firestore Database, open the **Rules** tab.
2. Delete everything in the box.
3. Open the file **`firestore.rules`** from this project, copy all of it, and paste it into the box.
4. Click **Publish**.

## Step 5: Get your app settings

1. Click the **⚙️ gear icon** next to *Project Overview* (top left), then **Project settings**.
2. Scroll down to **Your apps** and click the **web icon `</>`**.
3. Name the app `SmartPlanner` (leave *Firebase Hosting* unticked) and click **Register app**.
4. Firebase shows a block of code containing `const firebaseConfig = { ... }`. Copy just the part from `{` to `}`.

## Step 6: Paste the settings into SmartPlanner

1. On GitHub, open your SmartPlanner repository and go to the file **`js/config.js`**.
2. Click the **pencil icon ✏️** to edit it.
3. Replace the last line, `export const firebaseConfig = null;`, with your settings. It should look like this:

```js
export const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "smartplanner-xxxx.firebaseapp.com",
  projectId: "smartplanner-xxxx",
  storageBucket: "smartplanner-xxxx.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
```

4. Click **Commit changes**.

> These settings are safe to keep in a public repository. They only tell the website which database to use. The security rules from Step 4 protect the data.

## Step 7: Allow your website's address

1. Back in Firebase, open **Authentication → Settings → Authorized domains**.
2. Click **Add domain** and enter your GitHub Pages address without `https://`, for example `yourusername.github.io`.
3. If you later use your own domain (for example `smartplanner.co.tz`), add that too.

## Done ✅

Wait 1–2 minutes for GitHub Pages to update, then open your site. The yellow *Demo mode* bar will be gone. Create your account, create your event, and share the **join code** from the *Committee* page with your kamati.

---

### Good to know

- **Cost:** Firebase's free plan (Spark) allows 50,000 reads and 20,000 writes per day, which is plenty for many committees. If SmartPlanner grows into a paid product with many users, you can upgrade later.
- **Offline:** each phone keeps a copy of the data, so the app still opens with a weak connection. Changes sync when the phone is back online.
- **Demo data does not move over.** Anything you entered in demo mode stays on that device. Start fresh once the live database is on.
- **Backups:** *Event settings → Download full backup* saves everything in an event to one file.
