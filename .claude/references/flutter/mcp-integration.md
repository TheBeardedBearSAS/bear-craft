# Model Context Protocol (MCP) Integration - Flutter 3.50+

## Overview

Le **Model Context Protocol (MCP)** est un standard ouvert pour l'intégration d'assistants AI dans les applications. Flutter n'embarque pas de client MCP : l'application utilise un paquet tiers. MCP donne accès à des outils et des données ; l'appel au modèle (LLM) reste à la charge de l'application ou de son backend.

**Cas d'usage:**
- Assistants conversationnels intégrés
- Génération de contenu contextuel
- Outils de productivité AI-powered
- Interfaces de chat avec LLMs

## Installation

### Dépendances

```yaml
# pubspec.yaml
dependencies:
  flutter:
    sdk: flutter

  # Client MCP communautaire (makemind.dev) ; alternative Dart : dart_mcp (labs.dart.dev, expérimental)
  mcp_client: ^3.0.3

  flutter_riverpod: ^3.5.0
  riverpod_annotation: ^4.0.8
  flutter_secure_storage: ^11.2.0

  # Annulation
  async: ^2.13.0

  # Parsing Markdown
  flutter_markdown_plus: ^1.1.0  # flutter_markdown est abandonné

dev_dependencies:
  build_runner: ^2.16.2
  riverpod_generator: ^4.0.10
```

## Architecture MCP

### Concepts Clés

```
┌─────────────────────────────────────────────────────────────┐
│                    Flutter App (Host)                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                   MCP Client                         │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────────┐   │   │
│  │  │ Resources │  │   Tools   │  │    Prompts    │   │   │
│  │  └───────────┘  └───────────┘  └───────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                  Transport (stdio/Streamable HTTP)          │
│                           │                                 │
└───────────────────────────┼─────────────────────────────────┘
                            │
                   ┌────────┴────────┐
                   │   MCP Server    │
                   │ (outils, data)  │
                   └─────────────────┘
```

## Configuration Client

### Connexion

`mcp_client` 3.x n'a pas de transport WebSocket : utiliser Streamable HTTP (mobile, desktop, web) ou stdio (desktop).

```dart
// lib/features/ai/mcp_connection.dart
import 'package:mcp_client/mcp_client.dart';

Future<Client> connectMcp(String url, {String? token}) async {
  final result = await McpClient.createAndConnect(
    config: const McpClientConfig(name: 'MyFlutterApp', version: '1.0.0'),
    transportConfig: TransportConfig.streamableHttp(
      baseUrl: url,
      headers: {if (token != null) 'Authorization': 'Bearer $token'},
    ),
  );
  return result.get(); // lève l'exception en cas d'échec
}
```

### Configuration avec Riverpod

```dart
// lib/features/ai/mcp_providers.dart
import 'package:mcp_client/mcp_client.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';

import 'chat_service.dart';
import 'mcp_connection.dart';

part 'mcp_providers.g.dart';

// keepAlive : lus par ref.read, sans abonné ; en auto-dispose, la connexion serait coupée en route.
@Riverpod(keepAlive: true)
Future<Client> mcpClient(Ref ref) async {
  final client = await connectMcp('https://mcp.example.com/mcp');
  ref.onDispose(client.disconnect);
  return client;
}

/// À surcharger dans ProviderScope avec l'implémentation de votre backend.
@Riverpod(keepAlive: true)
LlmGateway llmGateway(Ref ref) => throw UnimplementedError();

@Riverpod(keepAlive: true)
Future<ChatService> chatService(Ref ref) async => ChatService(
      await ref.watch(mcpClientProvider.future),
      ref.watch(llmGatewayProvider),
    );
```

## Conversation avec l'AI

### Message Streaming

```dart
// lib/features/ai/chat_service.dart
import 'package:mcp_client/mcp_client.dart';

enum ChatRole { user, assistant }

class ChatMessage {
  final ChatRole role;
  final String content;

  const ChatMessage({required this.role, required this.content});
}

/// L'appel au modèle ne fait pas partie de MCP (backend, SDK du fournisseur).
abstract interface class LlmGateway {
  Stream<String> complete(List<ChatMessage> history, {required List<Tool> tools});
}

class ChatService {
  final Client _mcp;
  final LlmGateway _llm;

  ChatService(this._mcp, this._llm);

  /// Envoie l'historique au modèle avec les outils du serveur MCP.
  Stream<String> chat(List<ChatMessage> history) async* {
    final tools = await _mcp.listTools();
    yield* _llm.complete(history, tools: tools);
  }
}
```

### Widget de Chat

```dart
import 'package:flutter/material.dart';
import 'package:flutter_markdown_plus/flutter_markdown_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'chat_service.dart';
import 'mcp_providers.dart';

class ChatPage extends ConsumerStatefulWidget {
  const ChatPage({super.key});

  @override
  ConsumerState<ChatPage> createState() => _ChatPageState();
}

class _ChatPageState extends ConsumerState<ChatPage> {
  final _controller = TextEditingController();
  final _messages = <ChatMessage>[];
  String _currentResponse = '';
  bool _isLoading = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Assistant')),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              itemCount: _messages.length + (_currentResponse.isNotEmpty ? 1 : 0),
              itemBuilder: (context, index) {
                if (index < _messages.length) {
                  return _buildMessageTile(_messages[index]);
                }
                // Message en cours de streaming
                return _buildStreamingMessage();
              },
            ),
          ),
          _buildInputBar(),
        ],
      ),
    );
  }

  Widget _buildMessageTile(ChatMessage message) {
    final isUser = message.role == .user;

    return Align(
      alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.all(8),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: isUser ? Colors.blue[100] : Colors.grey[200],
          borderRadius: BorderRadius.circular(12),
        ),
        child: MarkdownBody(data: message.content),
      ),
    );
  }

  Widget _buildStreamingMessage() {
    return Align(
      alignment: Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.all(8),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.grey[200],
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            MarkdownBody(data: _currentResponse),
            const SizedBox(height: 4),
            const SizedBox(
              width: 16,
              height: 16,
              child: CircularProgressIndicator(strokeWidth: 2),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInputBar() {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(8),
        child: Row(
          children: [
            Expanded(
              child: TextField(
                controller: _controller,
                decoration: const InputDecoration(
                  hintText: 'Posez votre question...',
                  border: OutlineInputBorder(),
                ),
                enabled: !_isLoading,
              ),
            ),
            const SizedBox(width: 8),
            IconButton(
              icon: _isLoading
                  ? const CircularProgressIndicator()
                  : const Icon(Icons.send),
              onPressed: _isLoading ? null : _sendMessage,
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _sendMessage() async {
    final text = _controller.text.trim();
    if (text.isEmpty) return;

    setState(() {
      _messages.add(ChatMessage(role: .user, content: text));
      _controller.clear();
      _isLoading = true;
      _currentResponse = '';
    });

    try {
      final chatService = await ref.read(chatServiceProvider.future);

      await for (final chunk in chatService.chat(_messages)) {
        setState(() {
          _currentResponse += chunk;
        });
      }

      setState(() {
        _messages.add(ChatMessage(role: .assistant, content: _currentResponse));
        _currentResponse = '';
      });
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur: $e')),
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }
}
```

## Outils MCP

Les outils sont définis et exécutés par le **serveur** MCP ; le client les liste et les appelle.

### Appeler un Outil

```dart
import 'package:mcp_client/mcp_client.dart';

Future<String> getWeather(Client client, String location) async {
  final result = await client.callTool('get_weather', {'location': location});
  final text = result.content.whereType<TextContent>().map((c) => c.text).join('\n');
  if (result.isError == true) throw McpError(text);
  return text;
}
```

## Ressources MCP

### Lire des Ressources du Serveur

```dart
import 'package:flutter/foundation.dart';
import 'package:mcp_client/mcp_client.dart';

Future<void> fetchServerResources(Client client) async {
  // Lister les ressources disponibles
  final resources = await client.listResources();

  for (final resource in resources) {
    debugPrint('Resource: ${resource.name} (${resource.uri})');
  }

  // Lire une ressource spécifique
  final result = await client.readResource('config://app-settings');
  debugPrint('Content: ${result.contents.first.text}');
}
```

## Gestion des Erreurs

### Error Handling Robuste

```dart
import 'dart:async';

import 'package:mcp_client/mcp_client.dart';

import 'chat_service.dart';

class SafeChatService {
  final ChatService _chat;

  SafeChatService(this._chat);

  Stream<ChatEvent> sendMessageSafely(List<ChatMessage> history) async* {
    try {
      yield ChatEvent.loading();

      await for (final chunk in _chat.chat(history)) {
        yield ChatEvent.chunk(chunk);
      }

      yield ChatEvent.complete();
    } on TimeoutException {
      yield ChatEvent.error('Timeout : veuillez réessayer');
    } on McpError catch (e) {
      yield ChatEvent.error('Erreur MCP : ${e.message}');
    } catch (e) {
      yield ChatEvent.error('Erreur inattendue : $e');
    }
  }
}

sealed class ChatEvent {
  const ChatEvent();

  factory ChatEvent.loading() = LoadingEvent;
  factory ChatEvent.chunk(String text) = ChunkEvent;
  factory ChatEvent.complete() = CompleteEvent;
  factory ChatEvent.error(String message) = ErrorEvent;
}

class LoadingEvent extends ChatEvent {}
class ChunkEvent extends ChatEvent {
  final String text;
  const ChunkEvent(this.text);
}
class CompleteEvent extends ChatEvent {}
class ErrorEvent extends ChatEvent {
  final String message;
  const ErrorEvent(this.message);
}
```

## Bonnes Pratiques

### 1. Streaming pour UX Fluide

```dart
// ✅ BON - Streaming progressif
await for (final chunk in llm.complete(history, tools: tools)) {
  updateUI(chunk);
}

// ❌ MAUVAIS - Attendre la réponse complète
final response = await llm.complete(history, tools: tools).join();
updateUI(response);
```

### 2. Contexte Limité

```dart
// ✅ BON - Garder un historique limité
const maxHistoryLength = 10;
if (messages.length > maxHistoryLength) {
  messages.removeRange(0, messages.length - maxHistoryLength);
}

// ❌ MAUVAIS - Historique illimité (coûteux)
messages.add(newMessage);  // Sans limite
```

### 3. Annulation de Requêtes

```dart
import 'package:async/async.dart';
import 'package:mcp_client/mcp_client.dart';

class CancelableToolService {
  final Client _client;
  CancelableOperation<CallToolResult>? _currentOperation;

  CancelableToolService(this._client);

  Future<CallToolResult?> call(String name, Map<String, dynamic> arguments) async {
    // Ignorer le résultat de la requête précédente
    await _currentOperation?.cancel();

    final operation = CancelableOperation.fromFuture(
      _client.callTool(name, arguments),
    );
    _currentOperation = operation;

    return operation.valueOrCancellation();
  }

  void cancel() {
    _currentOperation?.cancel();
  }
}
```

## Sécurité

### Authentification

Passer le jeton à `connectMcp` (en-tête `Authorization`), ou utiliser `oauth:` (`McpOAuth`) du transport Streamable HTTP. Ne jamais embarquer de clé d'API d'un fournisseur LLM dans l'application : passer par un backend.

### Stockage Sécurisé des Clés

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiKeyStorage {
  final _storage = const FlutterSecureStorage();

  Future<void> saveApiKey(String key) async {
    await _storage.write(key: 'mcp_api_key', value: key);
  }

  Future<String?> getApiKey() async {
    return _storage.read(key: 'mcp_api_key');
  }
}
```

## Ressources

- [MCP Specification](https://modelcontextprotocol.io/specification)
- [Anthropic MCP Docs](https://code.claude.com/docs/en/mcp)
- [mcp_client](https://pub.dev/packages/mcp_client)

---

**Date de dernière mise à jour:** 2026-12-27
**Version:** 2.0.0
