import type { JwtPayload } from 'jsonwebtoken';

export type TWsProcessType = "log/fetch";

export type TWsPayLoadMsg = "初期データ" | "在室データ(ブロードキャスト)" ;

export type TWsPayLoad = {
	result: boolean;
	content: Record<string, any>[];
	message: TWsPayLoadMsg;
	timestamp: number; // タイムスタンプをオプションとして追加
};

export type TWsMessage = {
	type: TWsProcessType;
	payload: TWsPayLoad;
};

// Honoのコンテキストに型情報を追加
export type AppContext = {
	Variables: {
		broadcast: () => Promise<void>;
		// authMiddlewareでセットされるJWTのペイロードの型
		user?: string | JwtPayload;
	};
};