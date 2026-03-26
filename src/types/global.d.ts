/// <reference types="@webgpu/types" />

// WGSL shader imports
declare module "*.wgsl" {
  const value: string;
  export default value;
}
