// Tabuleiro de xadrez interativo. Recebe um FEN, a cor do jogador e devolve
// as jogadas por onMove(from, to). As regras vêm do chess.js.
import { useMemo, useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { Chess } from 'chess.js';
import { colors } from './ui';

// Usa os glifos "cheios" para as duas cores e pinta com cores diferentes.
// O ︎ força a renderização como texto (evita emoji no Android/iOS).
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const FILES = 'abcdefgh';

export default function ChessBoard({ fen, orientation = 'w', canMove, onMove, lastMove }) {
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width - 24, 480);
  const sq = (boardSize - 6) / 8; // desconta a borda de 3px

  const chess = useMemo(() => new Chess(fen), [fen]);
  const [selected, setSelected] = useState(null);
  useEffect(() => setSelected(null), [fen]);

  const targets = useMemo(() => {
    if (!selected) return new Set();
    return new Set(chess.moves({ square: selected, verbose: true }).map((m) => m.to));
  }, [chess, selected]);

  const checkSquare = useMemo(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    for (const row of chess.board()) {
      for (const p of row) if (p && p.type === 'k' && p.color === turn) return p.square;
    }
    return null;
  }, [chess]);

  function handlePress(square) {
    if (!canMove) return;
    const piece = chess.get(square);
    if (selected && targets.has(square)) {
      onMove(selected, square);
      setSelected(null);
      return;
    }
    if (piece && piece.color === chess.turn() && piece.color === orientation) {
      setSelected(square === selected ? null : square);
    } else {
      setSelected(null);
    }
  }

  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === 'w' ? FILES.split('') : FILES.split('').reverse();

  return (
    <View style={[styles.board, { width: boardSize, height: boardSize }]}>
      {ranks.map((rank, r) => (
        <View key={rank} style={styles.row}>
          {files.map((file, f) => {
            const square = `${file}${rank}`;
            const piece = chess.get(square);
            const isLight = (FILES.indexOf(file) + rank) % 2 === 1;
            const highlight =
              square === selected
                ? '#F6E05E'
                : lastMove && (lastMove.from === square || lastMove.to === square)
                  ? 'rgba(246, 224, 94, 0.55)'
                  : square === checkSquare
                    ? '#E57373'
                    : null;
            return (
              <Pressable
                key={square}
                onPress={() => handlePress(square)}
                style={{
                  width: sq,
                  height: sq,
                  backgroundColor: isLight ? colors.lightSquare : colors.darkSquare,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {highlight && <View style={[StyleSheet.absoluteFill, { backgroundColor: highlight }]} />}
                {piece && (
                  <Text
                    style={[
                      styles.piece,
                      { fontSize: sq * 0.78, lineHeight: sq * 0.95 },
                      piece.color === 'w' ? styles.white : styles.black,
                    ]}
                  >
                    {GLYPH[piece.type] + '︎'}
                  </Text>
                )}
                {targets.has(square) && (
                  <View
                    style={[
                      styles.dot,
                      piece
                        ? { width: sq * 0.9, height: sq * 0.9, borderRadius: sq, borderWidth: 4, backgroundColor: 'transparent' }
                        : { width: sq * 0.3, height: sq * 0.3, borderRadius: sq },
                    ]}
                  />
                )}
                {f === 0 && <Text style={[styles.coord, styles.rankLabel]}>{rank}</Text>}
                {r === 7 && <Text style={[styles.coord, styles.fileLabel]}>{file}</Text>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { borderWidth: 3, borderColor: colors.primary, borderRadius: 4, overflow: 'hidden', alignSelf: 'center' },
  row: { flexDirection: 'row' },
  piece: { textAlign: 'center', includeFontPadding: false },
  white: {
    color: '#FFFFFF',
    textShadowColor: '#000',
    textShadowRadius: 2,
    textShadowOffset: { width: 0, height: 0 },
  },
  black: { color: '#111111' },
  dot: { position: 'absolute', backgroundColor: 'rgba(31,58,46,0.45)', borderColor: 'rgba(31,58,46,0.45)' },
  coord: { position: 'absolute', fontSize: 10, fontWeight: '700', color: 'rgba(0,0,0,0.45)' },
  rankLabel: { top: 2, left: 3 },
  fileLabel: { bottom: 1, right: 3 },
});
