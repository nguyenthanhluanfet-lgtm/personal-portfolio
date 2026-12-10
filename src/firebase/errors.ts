import { auth } from './config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export class FirestoreAppError extends Error {
  readonly code?: string;
  readonly operationType: OperationType;
  readonly isPermissionDenied: boolean;

  constructor(
    message: string,
    options: { code?: string; operationType: OperationType; isPermissionDenied: boolean }
  ) {
    super(message);
    this.name = 'FirestoreAppError';
    this.code = options.code;
    this.operationType = options.operationType;
    this.isPermissionDenied = options.isPermissionDenied;
  }
}

function isPermissionError(error: unknown, rawMessage: string): boolean {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  if (code === 'permission-denied') return true;
  const lower = rawMessage.toLowerCase();
  return lower.includes('permission-denied') || lower.includes('insufficient permissions');
}

function isNetworkOrUnavailableError(error: unknown, rawMessage: string): boolean {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  if (code === 'unavailable' || code === 'deadline-exceeded') return true;
  const lower = rawMessage.toLowerCase();
  return lower.includes('client is offline') || lower.includes('network');
}

export function getFriendlyFirestoreMessage(
  error: unknown,
  operationType?: OperationType,
  fallback = 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.'
): string {
  const rawMessage = error instanceof Error ? error.message : String(error || '');

  if (isPermissionError(error, rawMessage)) {
    return operationType === OperationType.GET || operationType === OperationType.LIST
      ? 'Không đủ quyền truy cập dữ liệu. Vui lòng kiểm tra quyền quản trị của tài khoản.'
      : 'Không đủ quyền thực hiện thao tác dữ liệu. Vui lòng kiểm tra quyền quản trị của tài khoản.';
  }

  if (isNetworkOrUnavailableError(error, rawMessage)) {
    return 'Không thể kết nối máy chủ dữ liệu. Vui lòng kiểm tra kết nối mạng và thử lại.';
  }

  return fallback;
}

export function formatSafeErrorMessage(
  error: unknown,
  fallback = 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.'
): string {
  if (error instanceof FirestoreAppError) {
    return error.message;
  }

  if (error instanceof Error) {
    const trimmed = error.message.trim();
    if (
      !trimmed ||
      trimmed.startsWith('{') ||
      trimmed.includes('"authInfo"') ||
      trimmed.includes('"userId"') ||
      trimmed.toLowerCase().includes('firebase:') ||
      isPermissionError(error, trimmed) ||
      isNetworkOrUnavailableError(error, trimmed)
    ) {
      return getFriendlyFirestoreMessage(error, undefined, fallback);
    }
    return trimmed;
  }

  return fallback;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === 'object' && error !== null && typeof (error as { code?: unknown }).code === 'string'
      ? (error as { code: string }).code
      : undefined;
  const permissionDenied = isPermissionError(error, rawMessage);

  const isDev =
    typeof import.meta !== 'undefined' &&
    Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);

  if (isDev) {
    const currentUser = auth?.currentUser;
    const errInfo: FirestoreErrorInfo = {
      error: rawMessage,
      authInfo: {
        userId: currentUser?.uid,
        email: currentUser?.email,
        emailVerified: currentUser?.emailVerified,
        isAnonymous: currentUser?.isAnonymous,
        tenantId: currentUser?.tenantId,
        providerInfo:
          currentUser?.providerData?.map((provider) => ({
            providerId: provider.providerId,
            email: provider.email,
          })) || [],
      },
      operationType,
      path,
    };
    console.error('Firestore Error:', JSON.stringify(errInfo));
  }

  const defaultOpFallback =
    operationType === OperationType.GET || operationType === OperationType.LIST
      ? 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.'
      : 'Đã xảy ra lỗi khi xử lý dữ liệu. Vui lòng thử lại.';

  const friendlyMessage = getFriendlyFirestoreMessage(error, operationType, defaultOpFallback);

  throw new FirestoreAppError(friendlyMessage, {
    code,
    operationType,
    isPermissionDenied: permissionDenied,
  });
}
