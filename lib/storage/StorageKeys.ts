import { Serializable } from "../serialization/Serializable";
import { StorageKey } from "./StorageKey";

export type StorageKeys = Record<string, StorageKey<Serializable>>;
