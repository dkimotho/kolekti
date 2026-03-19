// Auto-generated stub — run `bunx convex dev` to generate real types
// This file allows the project to compile without a Convex deployment

import { GenericMutationCtx, GenericQueryCtx } from "convex/server";
import { GenericDataModel } from "convex/server";

type DataModel = GenericDataModel;
type MutationCtx = GenericMutationCtx<DataModel>;
type QueryCtx = GenericQueryCtx<DataModel>;

export function mutation<Args extends Record<string, any>>(config: {
  args: Args;
  handler: (ctx: MutationCtx, args: any) => any;
}) {
  return config;
}

export function query<Args extends Record<string, any>>(config: {
  args: Args;
  handler: (ctx: QueryCtx, args: any) => any;
}) {
  return config;
}
