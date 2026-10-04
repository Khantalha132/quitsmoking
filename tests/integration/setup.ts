import { beforeEach } from "@jest/globals";
import { resetTestDatabase } from "../mocks/expo-sqlite";

beforeEach(() => {
  resetTestDatabase();
});
