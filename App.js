import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

const DEFAULT_HARMFUL_WORDS = [
  { word: "idiot", category: "Bullying" },
  { word: "stupid", category: "Bullying" },
  { word: "hate", category: "Hate" },
  { word: "kill", category: "Violence" },
  { word: "damn", category: "Profanity" },
  { word: "ugly", category: "Bullying" },
  { word: "trash", category: "Harassment" },
  { word: "shut up", category: "Harassment" },
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskWord(word) {
  if (word.length <= 2) return "*".repeat(word.length);
  return word[0] + "*".repeat(word.length - 2) + word[word.length - 1];
}

function getRiskLevel(count) {
  if (count === 0) {
    return { label: "Safe", color: "#15803d", bg: "#dcfce7" };
  }
  if (count <= 2) {
    return { label: "Warning", color: "#a16207", bg: "#fef3c7" };
  }
  return { label: "Harmful", color: "#b91c1c", bg: "#fee2e2" };
}

function moderateText(text, wordsList) {
  let moderated = text;
  const foundEntries = [];

  wordsList.forEach((item) => {
    const regex = new RegExp(escapeRegExp(item.word), "gi");

    if (regex.test(moderated)) {
      foundEntries.push(item);
      moderated = moderated.replace(regex, (match) => maskWord(match));
    }
  });

  const uniqueFound = [];
  const seen = new Set();

  foundEntries.forEach((item) => {
    const key = `${item.word}-${item.category}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueFound.push(item);
    }
  });

  const categories = [...new Set(uniqueFound.map((item) => item.category))];
  const risk = getRiskLevel(uniqueFound.length);

  return {
    originalText: text,
    moderatedText: moderated,
    foundWords: uniqueFound.map((item) => item.word),
    categories,
    risk,
    totalFlags: uniqueFound.length,
  };
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [inputText, setInputText] = useState("");
  const [submittedText, setSubmittedText] = useState("");
  const [moderatedText, setModeratedText] = useState("");
  const [foundWords, setFoundWords] = useState([]);
  const [categories, setCategories] = useState([]);
  const [risk, setRisk] = useState(getRiskLevel(0));
  const [history, setHistory] = useState([]);

  const [customWord, setCustomWord] = useState("");
  const [customWords, setCustomWords] = useState([]);

  const allWords = useMemo(() => {
    const customFormatted = customWords.map((word) => ({
      word,
      category: "Custom",
    }));
    return [...DEFAULT_HARMFUL_WORDS, ...customFormatted];
  }, [customWords]);

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing fields", "Please enter email and password.");
      return;
    }
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setEmail("");
    setPassword("");
    setInputText("");
    setSubmittedText("");
    setModeratedText("");
    setFoundWords([]);
    setCategories([]);
    setRisk(getRiskLevel(0));
    setHistory([]);
    setCustomWord("");
    setCustomWords([]);
  };

  const handleModerate = () => {
    if (!inputText.trim()) {
      Alert.alert("Empty text", "Please enter some text first.");
      return;
    }

    const result = moderateText(inputText, allWords);

    setSubmittedText(result.originalText);
    setModeratedText(result.moderatedText);
    setFoundWords(result.foundWords);
    setCategories(result.categories);
    setRisk(result.risk);

    const newHistoryItem = {
      id: Date.now().toString(),
      text: result.originalText,
      moderatedText: result.moderatedText,
      risk: result.risk.label,
      categories: result.categories,
      foundWords: result.foundWords,
      time: new Date().toLocaleString(),
    };

    setHistory((prev) => [newHistoryItem, ...prev]);
  };

  const handleClear = () => {
    setInputText("");
    setSubmittedText("");
    setModeratedText("");
    setFoundWords([]);
    setCategories([]);
    setRisk(getRiskLevel(0));
  };

  const handleAddCustomWord = () => {
    const cleaned = customWord.trim().toLowerCase();

    if (!cleaned) {
      Alert.alert("Empty word", "Please enter a word first.");
      return;
    }

    const alreadyExists = allWords.some((item) => item.word.toLowerCase() === cleaned);

    if (alreadyExists) {
      Alert.alert("Exists", "This word is already in the moderation list.");
      return;
    }

    setCustomWords((prev) => [...prev, cleaned]);
    setCustomWord("");
  };

  const handleLoadSample = (text) => {
    setInputText(text);
  };

  const totalChecked = history.length;
  const harmfulChecked = history.filter((item) => item.risk !== "Safe").length;

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loginWrapper}>
          <View style={styles.loginCard}>
            <Text style={styles.title}>Welcome</Text>
            <Text style={styles.subtitle}>Login to continue</Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Text style={styles.title}>SafeText</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>
          Moderate text, detect risky words, and keep simple history
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalChecked}</Text>
            <Text style={styles.statLabel}>Checked</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{harmfulChecked}</Text>
            <Text style={styles.statLabel}>Flagged</Text>
          </View>
        </View>

        <View style={[styles.riskBadge, { backgroundColor: risk.bg }]}>
          <Text style={[styles.riskText, { color: risk.color }]}>
            Status: {risk.label}
          </Text>
        </View>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Type or paste text here..."
          multiline
          value={inputText}
          onChangeText={setInputText}
          textAlignVertical="top"
        />

        <Text style={styles.sectionTitle}>Sample Text</Text>
        <View style={styles.samplesRow}>
          <TouchableOpacity
            style={styles.sampleButton}
            onPress={() => handleLoadSample("You are stupid and ugly. I hate this.")}
          >
            <Text style={styles.sampleButtonText}>Harmful Sample</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sampleButton}
            onPress={() => handleLoadSample("Hello team, hope you are doing well today.")}
          >
            <Text style={styles.sampleButtonText}>Safe Sample</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={handleModerate}>
            <Text style={styles.buttonText}>Moderate</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.buttonText}>Clear</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Original Text</Text>
          <Text style={styles.cardText}>
            {submittedText || "No text submitted yet"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Moderated Text</Text>
          <Text style={styles.cardText}>
            {moderatedText || "No moderated text yet"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Detected Harmful Words</Text>
          <Text style={styles.cardText}>
            {foundWords.length > 0 ? foundWords.join(", ") : "No harmful words found"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Categories</Text>
          <Text style={styles.cardText}>
            {categories.length > 0 ? categories.join(", ") : "No categories detected"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Add Custom Harmful Word</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter custom word"
            value={customWord}
            onChangeText={setCustomWord}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.button} onPress={handleAddCustomWord}>
            <Text style={styles.buttonText}>Add Word</Text>
          </TouchableOpacity>

          <Text style={[styles.cardText, { marginTop: 12 }]}>
            {customWords.length > 0
              ? `Custom words: ${customWords.join(", ")}`
              : "No custom words added"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>History</Text>
          {history.length === 0 ? (
            <Text style={styles.cardText}>No moderation history yet</Text>
          ) : (
            history.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <Text style={styles.historyTime}>{item.time}</Text>
                <Text style={styles.historyRisk}>Risk: {item.risk}</Text>
                <Text style={styles.historyText}>Input: {item.text}</Text>
                <Text style={styles.historyText}>
                  Words: {item.foundWords.length > 0 ? item.foundWords.join(", ") : "None"}
                </Text>
                <Text style={styles.historyText}>
                  Categories: {item.categories.length > 0 ? item.categories.join(", ") : "None"}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  loginWrapper: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  loginCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 15,
    color: "#4b5563",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
    color: "#111827",
  },
  input: {
    minHeight: 55,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: {
    minHeight: 130,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  samplesRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  button: {
    // flex: 1,
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  clearButton: {
    flex: 1,
    backgroundColor: "#6b7280",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  sampleButton: {
    flex: 1,
    backgroundColor: "#e5e7eb",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  sampleButtonText: {
    color: "#111827",
    fontWeight: "600",
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#111827",
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
    color: "#374151",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  statLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },
  riskBadge: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    marginBottom: 16,
  },
  riskText: {
    fontSize: 14,
    fontWeight: "700",
  },
  historyItem: {
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 12,
    marginTop: 12,
  },
  historyTime: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  historyRisk: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  historyText: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 2,
  },
});