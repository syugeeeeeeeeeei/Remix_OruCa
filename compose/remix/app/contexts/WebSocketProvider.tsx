import { apiRoutes } from "@ShardTypes/UserDefTypes/api/routes";
import type { TWsMessage } from "@ShardTypes/UserDefTypes/api/types"; // ★★★ 型をインポート ★★★
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import useWebSocket, { type ReadyState } from "react-use-websocket";

interface WebSocketContextProps {
	lastMessage: MessageEvent | null;
	lastJsonMessage: TWsMessage | null; // ★★★ 型をunknownからTWsMessageに修正 ★★★
	readyState: ReadyState;
	sendJsonMessage: (jsonMessage: any, keep?: boolean) => void;
}

const WebSocketContext = createContext<WebSocketContextProps | null>(null);

export const useWebSocketContext = () => {
	const context = useContext(WebSocketContext);
	if (!context) {
		throw new Error("useWebSocketContext must be used within a WebSocketProvider");
	}
	return context;
};

// 音声再生関数
async function playBeep(hz: number, volume: number, length: number) {
	const audioCtx = new (window.AudioContext)();
	if (audioCtx.state === 'suspended') {
		await audioCtx.resume();
	}
	const oscillator = audioCtx.createOscillator();
	const gainNode = audioCtx.createGain();
	oscillator.type = "square";
	oscillator.frequency.setValueAtTime(hz, audioCtx.currentTime);
	gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
	oscillator.connect(gainNode);
	gainNode.connect(audioCtx.destination);
	oscillator.start();
	oscillator.stop(audioCtx.currentTime + length);
}


export function WebSocketProvider({ children }: { children: React.ReactNode }) {
	const [lastMessage, setLastMessage] = useState<MessageEvent | null>(null);

	const getSocketUrl = () => {
		if (typeof window === 'undefined') {
			return null;
		}
		const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
		const host = window.location.host;
		return `${protocol}//${host}${apiRoutes.webSocket}`;
	};

	const socketUrl = getSocketUrl();

	// ★★★ useWebSocketに型を指定 ★★★
	const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket<TWsMessage>(socketUrl, {
		onOpen: () => console.log('WebSocket connection opened'),
		onClose: () => console.log('WebSocket connection closed'),
		shouldReconnect: (closeEvent) => true,
		onMessage: (event: WebSocketEventMap['message']) => {
			setLastMessage(event);
		}
	});

	// 音声再生のロジック
	useEffect(() => {
		if (lastJsonMessage && lastJsonMessage.type === "log/fetch") {
			const { message, timestamp } = lastJsonMessage.payload;
			const lastProcessedTimestamp = sessionStorage.getItem('lastProcessedTimestamp');

			if (message === "在室データ(ブロードキャスト)" && String(timestamp) !== lastProcessedTimestamp) {
				playBeep(1200, 0.1, 0.2).catch(err => console.warn(err.message));
				sessionStorage.setItem('lastProcessedTimestamp', String(timestamp));
			}
		}
	}, [lastJsonMessage]);


	const contextValue = useMemo(
		() => ({
			lastMessage,
			lastJsonMessage,
			readyState,
			sendJsonMessage
		}),
		[lastMessage, lastJsonMessage, readyState, sendJsonMessage]
	);

	return (
		<WebSocketContext.Provider value={contextValue}>
			{children}
		</WebSocketContext.Provider>
	);
}