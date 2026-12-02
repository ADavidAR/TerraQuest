const storage = {
  getItem: (key) => Promise.resolve(globalThis.localStorage.getItem(key)),
  setItem: (key, value) =>
    Promise.resolve(globalThis.localStorage.setItem(key, value)),
};
export default storage;
