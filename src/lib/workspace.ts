/**
 * The local app has one workspace. A hosted version would resolve this from the signed-in
 * user instead, so nothing else should assume there is only one.
 */
export const LOCAL_WORKSPACE_ID = "00000000-0000-0000-0000-000000000001";

export function currentWorkspaceId(): string {
  return LOCAL_WORKSPACE_ID;
}
