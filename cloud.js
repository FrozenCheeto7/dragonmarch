// Talks to Firebase: accounts, and the games shared between phones. The rest of the game only uses window.CLOUD.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, updateDoc, runTransaction, onSnapshot, collection, query, where } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const app = initializeApp({ // these identify the project; they are not a password. firestore.rules decides who can do what
  apiKey: "AIzaSyDnlFK-KZ1sfOnO0n6v8z9agJoDsJ8wSmU",
  authDomain: "dragonmarch-a100d.firebaseapp.com",
  projectId: "dragonmarch-a100d",
  storageBucket: "dragonmarch-a100d.firebasestorage.app",
  messagingSenderId: "308467604639",
  appId: "1:308467604639:web:3c13721243fad9533416aa",
});
const auth = getAuth(app), db = getFirestore(app), ref = (id) => doc(db, "games", id);
let tell = () => {}, hold = false; const who = (u) => (u ? { uid: u.uid, name: u.displayName || "", named: !!u.displayName } : null);
const nameRef = (n) => doc(db, "names", n.toLowerCase()), palRef = (id) => doc(db, "friends", id), many = (what, field, cb, bad, keep = () => true) => onSnapshot(query(collection(db, what), where(field, "array-contains", auth.currentUser.uid)), (q) => cb(q.docs.map((d) => ({ ...d.data(), id: d.id })).filter(keep)), bad);
const claim = async (n) => { await setDoc(nameRef(n), { uid: auth.currentUser.uid, name: n }); await updateProfile(auth.currentUser, { displayName: n }); }; // a username belongs to one person: the rules refuse a second claim

// The alert sender's address is kept in alerts.txt, next to the game
let sender = null; const findSender = async () => { if (sender) return sender; const r = await fetch("alerts.txt", { cache: "no-store" }); if (!r.ok) throw 0; const m = /[a-z0-9.-]+\.workers\.dev/i.exec(await r.text()); if (!m) throw 0; return (sender = "https://" + m[0].toLowerCase() + "/"); };
const pushRef = () => doc(db, "push", auth.currentUser.uid);
window.CLOUD = {
  pushKey: "BHonHRE1Wwc8WZXNlZeSiQ644lqYCRhsKI0RUrwPNWvrimVLl1sFrNO6rm-OJT2M-kh2vO7x-kt7brOGsMKiXYU",
  async savePush(id, s) { const d = await getDoc(pushRef()), l = ((d.exists() && d.data().subs) || []).filter((z) => z.id !== id); if (s) l.push({ id, s, at: Date.now() }); await setDoc(pushRef(), { subs: l.slice(-5) }); }, // one entry for each device with alerts on
  async nudge(kind, id = "") { try { const r = await fetch(await findSender(), { method: "POST", keepalive: true, body: JSON.stringify({ kind, id, token: await auth.currentUser.getIdToken() }) }); return (await r.json()).sent; } catch { return -1; } }, // asks the sender on Cloudflare to pass on an alert
  onUser(cb) { tell = () => cb(who(auth.currentUser)); return onAuthStateChanged(auth, (u) => { if (!hold) cb(who(u)); }); },
  async signUp(name, email, pw) { hold = true; try { await createUserWithEmailAndPassword(auth, email, pw); try { await claim(name); } catch {} } finally { hold = false; } tell(); }, // if the name was taken a moment ago, the game asks for another
  async claim(n) { await claim(n); tell(); },
  async lookUp(n) { const d = await getDoc(nameRef(n)); return d.exists() ? d.data() : null; },
  logIn: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
  reset: (email) => sendPasswordResetEmail(auth, email),
  logOut: () => signOut(auth),
  mine: (cb, bad) => many("games", "uids", cb, bad),
  asks: (cb, bad) => many("games", "asked", cb, bad, (q) => q.status === "open"),
  pals: (cb, bad) => many("friends", "uids", cb, bad),
  askPal: (id, data) => setDoc(palRef(id), data), okPal: (id) => updateDoc(palRef(id), { ok: true }), dropPal: (id) => deleteDoc(palRef(id)),
  async find(id) { const d = await getDoc(ref(id)); return d.exists() ? { ...d.data(), id } : null; },
  create: (id, data) => setDoc(ref(id), data),
  change: (id, fn) => runTransaction(db, async (t) => { const d = await t.get(ref(id)); if (!d.exists()) throw new Error("This game was deleted."); t.update(ref(id), fn(d.data())); }),
  drop: (id) => deleteDoc(ref(id)),
};
dispatchEvent(new Event("cloud"));
