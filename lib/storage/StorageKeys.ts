import { Serializable } from "../common/Serializable";
import { StorageKey } from "./StorageKey";

export type StorageKeys = Record<string, StorageKey<Serializable>>;
