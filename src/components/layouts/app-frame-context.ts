"use client";

import { createContext, useContext } from "react";

/** Set by AppFrame. */
export const InAppFrame = createContext(false);

/** True inside an AppFrame: skeletons then render content only, no shell of their own. */
export const useInAppFrame = () => useContext(InAppFrame);
