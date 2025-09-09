import React from "react";

type Props = {
  children: React.ReactNode;
};

const HText = ({ children }: Props) => {
  return (
    <h1 className="basis-3/5 font-montserrat text-4xl font-extrabold text-center mb-4 drop-shadow-xl animate-fade-in">
      {children}
    </h1>
  );
};

export default HText;
