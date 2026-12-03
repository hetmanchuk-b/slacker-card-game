/// <reference types="vite/client" />

// D014 excludes Chat from the player UI, not its retained implementation/tests.
// Only the isolated browser-test server defines this boolean. No URL, storage,
// global window flag or server environment variable enables it. Production is false.
export const retainedChatTestUi =
  import.meta.env.DEV && import.meta.env.PENKY_RETAINED_CHAT_TEST_UI === true;
