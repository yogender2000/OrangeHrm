import { mergeTests } from "@playwright/test";
import  {pageFixtures} from "./page.fixtures";

export const test = mergeTests(pageFixtures); 

export {expect,request} from "@playwright/test";