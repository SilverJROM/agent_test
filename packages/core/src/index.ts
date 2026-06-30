export type CoreMarker = {
  name: string;
  version: string;
};

export const createCoreMarker = (name: string): CoreMarker => ({
  name,
  version: "0.1.0"
});
