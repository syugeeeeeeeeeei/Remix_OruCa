import { extendTheme } from "@chakra-ui/react";
import '@fontsource/biz-udpgothic/400.css';

export const theme = extendTheme({
	colors: {
		default: { value: "rgb(30, 14, 81)" },
		none: { value: "rgb(122, 122, 122)" }
	},
	fonts: {
		heading: `'BIZ UDPGothic', sans-serif`,
		body: `'BIZ UDPGothic', sans-serif`,
	},
});