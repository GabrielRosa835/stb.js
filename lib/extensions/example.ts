import { Extensible, Extension, FluentExtension } from "./Extensible";

export type Test = Extensible<Test> & {
    value: number;
};

export function Test(value: number): Test
{
    const instance = { value } as Test;
    instance.apply = (extension) => extension(instance);
    return instance;
}



export const TestExtensions = {
    add(other: Test): FluentExtension<Test, Test>
    {
        return (test) => Test(test.value + other.value);
    },
    multiply(other: Test): FluentExtension<Test, Test>
    {
        return (test) => Test(test.value * other.value);
    },
    toString(): Extension<Test, string>
    {
        return (test) => String(test);
    },
}
export type TestExtensions = typeof TestExtensions;

// Works
const result1: string = Test(5)
    .apply(TestExtensions.add(Test(10)))
    .apply(TestExtensions.multiply(Test(4)))
    .apply(TestExtensions.toString());

const { add, multiply, toString } = TestExtensions;

// Also works
const result2: string = Test(5)
    .apply(add(Test(10)))
    .apply(multiply(Test(4)))
    .apply(toString());