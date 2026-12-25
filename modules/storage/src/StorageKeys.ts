import { Serializable } from "../../serialization/src/Serializable";
import { StorageKey } from "./StorageKey";

export type StorageKeys = Record<string, StorageKey<Serializable>>;
