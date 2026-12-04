import describeAuthError from "../../auth/authErrors";
import { MAX_ACTIVE_ACCESS_TOKENS } from "../../constants/accessTokens";

export default function describeCreateError(error, t) {
  if (error?.code === "TOKEN_LIMIT_REACHED") {
    return {
      tone: "danger",
      message: t.tokensLimitReached(MAX_ACTIVE_ACCESS_TOKENS),
    };
  }

  return describeAuthError(error, t).alert;
}
