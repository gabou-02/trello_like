import React, { type PropsWithChildren } from "react";

function Corps({ children }: PropsWithChildren<{}>) {
  return <div className="bg-stone-100 ">{children}</div>;
}

export { Corps };