# Flutter-Architektur - Clean Architecture & Best Practices

## Kernprinzip

Die Flutter-Architektur muss den **Clean Architecture**-Prinzipien folgen, die von Robert C. Martin (Uncle Bob) populär gemacht und an den Flutter/Dart-Kontext angepasst wurden.

**Ziele**:
- Separation of Concerns
- Maximale Testbarkeit
- Framework-Unabhängigkeit
- UI-Unabhängigkeit
- Datenbank-Unabhängigkeit
- Wartbarkeit und Skalierbarkeit

---

## Überblick: Clean Architecture

### Die 3 Hauptschichten

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION                          │
│  (UI, State Management, Navigation)                     │
│                                                         │
│  - Pages (Screens)                                      │
│  - Widgets                                              │
│  - BLoC / Riverpod / Provider                          │
│  - View Models                                          │
│                                                         │
│  Abhängig von: DOMAIN                                   │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│                      DOMAIN                             │
│  (Geschäftslogik, Entities, Use Cases)                 │
│                                                         │
│  - Entities (reine Geschäftsmodelle)                   │
│  - Use Cases (Geschäftslogik)                          │
│  - Repository Interfaces                               │
│                                                         │
│  Abhängig von NICHTS (reinste Schicht)                │
└─────────────────────────────────────────────────────────┘
                         ↑
┌─────────────────────────────────────────────────────────┐
│                       DATA                              │
│  (Datenquellen, Repositories, Models)                  │
│                                                         │
│  - Models (Serialisierung)                             │
│  - Data Sources (Remote, Local)                        │
│  - Repository Implementations                          │
│                                                         │
│  Abhängig von: DOMAIN (implementiert Interfaces)       │
└─────────────────────────────────────────────────────────┘
```

### Abhängigkeitsregel

**ENTSCHEIDEND**: Abhängigkeiten müssen immer nach innen zeigen.

```
PRESENTATION → DOMAIN ← DATA
     ↓                    ↑
  Abhängig von        Abhängig von
```

---

## Vollständige Ordnerstruktur

### Empfohlene Organisation

```
lib/
├── core/                           # Geteilte Funktionalität
│   ├── constants/                  # Globale Konstanten
│   │   ├── api_constants.dart
│   │   ├── app_constants.dart
│   │   └── storage_constants.dart
│   │
│   ├── errors/                     # Fehlerbehandlung
│   │   ├── exceptions.dart
│   │   └── failures.dart
│   │
│   ├── extensions/                 # Dart Extensions
│   │   ├── build_context_extension.dart
│   │   ├── date_time_extension.dart
│   │   └── string_extension.dart
│   │
│   ├── network/                    # Netzwerkkonfiguration
│   │   ├── api_client.dart
│   │   ├── network_info.dart
│   │   └── interceptors/
│   │       ├── auth_interceptor.dart
│   │       └── logging_interceptor.dart
│   │
│   ├── theme/                      # App-Theme
│   │   ├── app_theme.dart
│   │   ├── colors.dart
│   │   ├── text_styles.dart
│   │   └── dimensions.dart
│   │
│   ├── utils/                      # Utilities
│   │   ├── validators.dart
│   │   ├── formatters.dart
│   │   └── helpers.dart
│   │
│   └── widgets/                    # Wiederverwendbare Widgets
│       ├── app_button.dart
│       ├── app_text_field.dart
│       ├── loading_indicator.dart
│       └── error_widget.dart
│
├── features/                       # Geschäftsfunktionen
│   │
│   ├── authentication/             # Feature: Authentifizierung
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   │   ├── auth_local_datasource.dart
│   │   │   │   └── auth_remote_datasource.dart
│   │   │   ├── models/
│   │   │   │   ├── login_request_model.dart
│   │   │   │   ├── login_response_model.dart
│   │   │   │   └── user_model.dart
│   │   │   └── repositories/
│   │   │       └── auth_repository_impl.dart
│   │   │
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── user.dart
│   │   │   ├── repositories/
│   │   │   │   └── auth_repository.dart
│   │   │   └── usecases/
│   │   │       ├── login.dart
│   │   │       ├── logout.dart
│   │   │       ├── register.dart
│   │   │       └── get_current_user.dart
│   │   │
│   │   └── presentation/
│   │       ├── bloc/
│   │       │   ├── auth_bloc.dart
│   │       │   ├── auth_event.dart
│   │       │   └── auth_state.dart
│   │       ├── pages/
│   │       │   ├── login_page.dart
│   │       │   └── register_page.dart
│   │       └── widgets/
│   │           ├── login_form.dart
│   │           └── social_login_buttons.dart
│   │
│   ├── products/                   # Feature: Produkte
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   │   ├── product_local_datasource.dart
│   │   │   │   └── product_remote_datasource.dart
│   │   │   ├── models/
│   │   │   │   └── product_model.dart
│   │   │   └── repositories/
│   │   │       └── product_repository_impl.dart
│   │   │
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── product.dart
│   │   │   ├── repositories/
│   │   │   │   └── product_repository.dart
│   │   │   └── usecases/
│   │   │       ├── get_products.dart
│   │   │       ├── get_product_detail.dart
│   │   │       └── search_products.dart
│   │   │
│   │   └── presentation/
│   │       ├── bloc/
│   │       │   ├── product_list/
│   │       │   │   ├── product_list_bloc.dart
│   │       │   │   ├── product_list_event.dart
│   │       │   │   └── product_list_state.dart
│   │       │   └── product_detail/
│   │       │       ├── product_detail_bloc.dart
│   │       │       ├── product_detail_event.dart
│   │       │       └── product_detail_state.dart
│   │       ├── pages/
│   │       │   ├── product_list_page.dart
│   │       │   └── product_detail_page.dart
│   │       └── widgets/
│   │           ├── product_card.dart
│   │           ├── product_grid.dart
│   │           └── product_search_bar.dart
│   │
│   └── [other_features]/          # Andere Features...
│
├── config/                         # Konfiguration
│   ├── routes/
│   │   ├── app_router.dart
│   │   └── route_names.dart
│   └── env/
│       ├── env.dart
│       └── env_config.dart
│
├── dependency_injection.dart       # DI-Konfiguration (get_it/injectable)
└── main.dart                       # Entry Point
```

---

## DOMAIN Layer: Der Geschäftskern

### 1. Entities

**Rolle**: Reine Geschäftsobjekte, ohne Persistenz- oder Präsentationslogik.

**Eigenschaften**:
- Unveränderlich (prefer `@immutable` oder `@freezed`)
- Keine externen Abhängigkeiten
- Keine JSON-Annotationen
- Inhaltsbasierte Gleichheit (use `Equatable`)

```dart
// lib/features/products/domain/entities/product.dart

import 'package:equatable/equatable.dart';

/// Repräsentiert ein Produkt in der Geschäftsdomäne.
///
/// Diese Klasse ist eine reine Entity ohne externe Abhängigkeiten.
class Product extends Equatable {
  /// Eindeutiger Bezeichner des Produkts
  final String id;

  /// Produktname
  final String name;

  /// Detaillierte Beschreibung
  final String description;

  /// Preis in Cents (vermeidet Float-Probleme)
  final int priceInCents;

  /// Haupt-Bild-URL
  final String imageUrl;

  /// Produktkategorie
  final String category;

  /// Verfügbarer Bestand
  final int stock;

  /// Erstellungsdatum
  final DateTime createdAt;

  const Product({
    required this.id,
    required this.name,
    required this.description,
    required this.priceInCents,
    required this.imageUrl,
    required this.category,
    required this.stock,
    required this.createdAt,
  });

  /// Gibt den formatierten Preis in Euro zurück
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  /// Gibt an, ob das Produkt auf Lager ist
  bool get isInStock => stock > 0;

  /// Gibt an, ob der Bestand niedrig ist (< 10)
  bool get isLowStock => stock > 0 && stock < 10;

  @override
  List<Object?> get props => [
        id,
        name,
        description,
        priceInCents,
        imageUrl,
        category,
        stock,
        createdAt,
      ];
}
```

**Alternative mit Freezed** (empfohlen für weniger Boilerplate):

```dart
// lib/features/products/domain/entities/product.dart

import 'package:freezed_annotation/freezed_annotation.dart';

part 'product.freezed.dart';

@freezed
abstract class Product with _$Product {
  const Product._(); // Private Constructor für Custom-Methoden

  const factory Product({
    required String id,
    required String name,
    required String description,
    required int priceInCents,
    required String imageUrl,
    required String category,
    required int stock,
    required DateTime createdAt,
  }) = _Product;

  // Custom Getter
  String get formattedPrice {
    final euros = priceInCents / 100;
    return '${euros.toStringAsFixed(2)} €';
  }

  bool get isInStock => stock > 0;
  bool get isLowStock => stock > 0 && stock < 10;
}
```

### 2. Repository Interfaces

**Rolle**: Verträge die definieren, wie auf Daten zugegriffen wird, ohne Implementierung.

**Eigenschaften**:
- Abstrakte Klasse oder reines Interface
- Rückgabe `Either<Failure, Success>` (mit **fpdart** — `dartz` ist nicht mehr gepflegt) oder die native `Result<T>` sealed class (empfohlen)
- Async mit `Future`
- Benennung: `[Entity]Repository`

```dart
// lib/features/products/domain/repositories/product_repository.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';

/// Interface für den Zugriff auf Produktdaten.
///
/// Dieses Interface definiert den Vertrag, den jede
/// konkrete Implementierung des Produkt-Repositories erfüllen muss.
abstract class ProductRepository {
  /// Ruft die Liste aller Produkte ab.
  ///
  /// Gibt [Right<List<Product>>] bei Erfolg zurück,
  /// oder [Left<Failure>] bei Fehler.
  Future<Either<Failure, List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  /// Ruft ein Produkt anhand seiner ID ab.
  ///
  /// Gibt [Right<Product>] zurück, wenn das Produkt existiert,
  /// oder [Left<Failure>] wenn nicht gefunden oder Fehler.
  Future<Either<Failure, Product>> getProductById(String id);

  /// Sucht Produkte nach Name oder Beschreibung.
  ///
  /// [query]: Suchbegriff
  /// [category]: Optionaler Kategoriefilter
  Future<Either<Failure, List<Product>>> searchProducts({
    required String query,
    String? category,
  });

  /// Ruft Produkte aus einer bestimmten Kategorie ab.
  Future<Either<Failure, List<Product>>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  });
}
```

**Alternative mit Result<T>** (native sealed class — empfohlen für Dart 3.x):

```dart
// lib/core/utils/result.dart
import 'package:freezed_annotation/freezed_annotation.dart';

import '../../features/products/domain/entities/product.dart';

part 'result.freezed.dart';

@freezed
sealed class Result<T> with _$Result<T> {
  const factory Result.success(T data) = Success<T>;
  const factory Result.failure(String error) = ResultFailure<T>;
}

// Verwendung im Repository
abstract class ProductRepository {
  Future<Result<List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  });

  Future<Result<Product>> getProductById(String id);
}
```

### 3. Use Cases

**Rolle**: Kapseln die Geschäftslogik für eine spezifische Aktion.

**Prinzip**: Ein Use Case = Eine Geschäftsaktion

**Eigenschaften**:
- Einzelne öffentliche Methode: `call()`
- Nimmt Repository via Dependency Injection
- Enthält Validierungen und Geschäftsregeln
- Benennung: Verb im Infinitiv (GetProducts, CreateOrder, etc.)

```dart
// lib/features/products/domain/usecases/get_products.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';
import '../repositories/product_repository.dart';

/// Ruft die paginierte Liste der Produkte ab.
///
/// Dieser Use Case behandelt die Geschäftslogik für den Abruf von Produkten,
/// einschließlich Parametervalidierung.
class GetProducts {
  final ProductRepository repository;

  GetProducts(this.repository);

  /// Führt den Use Case aus.
  ///
  /// [page]: Seitennummer (beginnt bei 1)
  /// [limit]: Anzahl der Elemente pro Seite (max 100)
  ///
  /// Gibt [Right<List<Product>>] bei Erfolg zurück,
  /// oder [Left<Failure>] bei Fehler.
  Future<Either<Failure, List<Product>>> call({
    int page = 1,
    int limit = 20,
  }) async {
    // Geschäftsparametervalidierung
    if (page < 1) {
      return const Left(ValidationFailure('Seite muss >= 1 sein'));
    }

    if (limit < 1 || limit > 100) {
      return const Left(ValidationFailure('Limit muss zwischen 1 und 100 liegen'));
    }

    // Delegation an Repository
    return await repository.getProducts(page: page, limit: limit);
  }
}
```

```dart
// lib/features/products/domain/usecases/search_products.dart

import 'package:fpdart/fpdart.dart';
import 'package:equatable/equatable.dart';
import '../../../../core/errors/failures.dart';
import '../entities/product.dart';
import '../repositories/product_repository.dart';

/// Parameter der Produktsuche.
class SearchProductsParams extends Equatable {
  final String query;
  final String? category;
  final int? minPrice;
  final int? maxPrice;
  final bool inStockOnly;

  const SearchProductsParams({
    required this.query,
    this.category,
    this.minPrice,
    this.maxPrice,
    this.inStockOnly = false,
  });

  @override
  List<Object?> get props => [query, category, minPrice, maxPrice, inStockOnly];
}

/// Sucht Produkte nach verschiedenen Kriterien.
class SearchProducts {
  final ProductRepository repository;

  SearchProducts(this.repository);

  Future<Either<Failure, List<Product>>> call(
    SearchProductsParams params,
  ) async {
    // Validierung
    if (params.query.trim().isEmpty) {
      return const Left(ValidationFailure('Query cannot be empty'));
    }

    if (params.query.length < 2) {
      return const Left(ValidationFailure('Query must be at least 2 characters'));
    }

    if (params.minPrice != null && params.maxPrice != null) {
      if (params.minPrice! > params.maxPrice!) {
        return const Left(
          ValidationFailure('Min price cannot be greater than max price'),
        );
      }
    }

    // Produkte abrufen
    final result = await repository.searchProducts(
      query: params.query,
      category: params.category,
    );

    // Nachbearbeitung (bei Bedarf Filterung auf dem Client)
    return result.fold(
      (failure) => Left(failure),
      (products) {
        var filtered = products;

        // Preisfilter
        if (params.minPrice != null) {
          filtered = filtered
              .where((p) => p.priceInCents >= params.minPrice!)
              .toList();
        }

        if (params.maxPrice != null) {
          filtered = filtered
              .where((p) => p.priceInCents <= params.maxPrice!)
              .toList();
        }

        // Bestandsfilter
        if (params.inStockOnly) {
          filtered = filtered.where((p) => p.isInStock).toList();
        }

        return Right(filtered);
      },
    );
  }
}
```

---

## DATA-Schicht: Datenzugriff

### 1. Models (DTOs - Data Transfer Objects)

**Rolle**: Datendarstellung für Serialisierung/Deserialisierung.

**Merkmale**:
- JSON-Annotationen
- Methoden `fromJson` / `toJson`
- Konvertierung von/zur Entity
- Kann Mapping-Logik enthalten

```dart
// lib/features/products/data/models/product_model.dart

import 'package:freezed_annotation/freezed_annotation.dart';
import '../../domain/entities/product.dart';

part 'product_model.freezed.dart';
part 'product_model.g.dart';

/// Datenmodell von Product mit JSON-Serialisierung.
@freezed
abstract class ProductModel with _$ProductModel {
  const ProductModel._();

  const factory ProductModel({
    required String id,
    required String name,
    required String description,
    @JsonKey(name: 'price_cents') required int priceInCents,
    @JsonKey(name: 'image_url') required String imageUrl,
    required String category,
    required int stock,
    @JsonKey(name: 'created_at') required DateTime createdAt,
  }) = _ProductModel;

  /// Deserialisierung aus JSON
  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  /// Konvertierung in die Domain-Entität
  Product toEntity() {
    return Product(
      id: id,
      name: name,
      description: description,
      priceInCents: priceInCents,
      imageUrl: imageUrl,
      category: category,
      stock: stock,
      createdAt: createdAt,
    );
  }

  /// Erzeugung aus der Domain-Entität
  factory ProductModel.fromEntity(Product product) {
    return ProductModel(
      id: product.id,
      name: product.name,
      description: product.description,
      priceInCents: product.priceInCents,
      imageUrl: product.imageUrl,
      category: product.category,
      stock: product.stock,
      createdAt: product.createdAt,
    );
  }
}
```

**Umgang mit nullbaren API-Werten**:

```dart
// Wenn die API null liefern kann
@freezed
abstract class ProductModel with _$ProductModel {
  const ProductModel._();

  const factory ProductModel({
    required String id,
    required String name,
    String? description, // In der API nullbar
    @JsonKey(name: 'price_cents') required int priceInCents,
    @JsonKey(name: 'image_url') String? imageUrl, // In der API nullbar
    required String category,
    @Default(0) int stock, // Standardwert
    @JsonKey(name: 'created_at') required DateTime createdAt,
  }) = _ProductModel;

  factory ProductModel.fromJson(Map<String, dynamic> json) =>
      _$ProductModelFromJson(json);

  Product toEntity() {
    return Product(
      id: id,
      name: name,
      description: description ?? '', // Standardwert für die Entität
      priceInCents: priceInCents,
      imageUrl: imageUrl ?? 'assets/images/placeholder.png',
      category: category,
      stock: stock,
      createdAt: createdAt,
    );
  }
}
```

### 2. Data Sources

**Rolle**: Direkter Zugriff auf die Datenquellen (API, lokale DB, Cache).

**Typen**:
- `RemoteDataSource`: REST-API, GraphQL usw.
- `LocalDataSource`: SQLite, Hive, SharedPreferences usw.

#### Remote Data Source (API)

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';
import '../models/product_model.dart';

part 'product_remote_datasource.g.dart';

/// Entfernte Datenquelle der Produkte (API).
@RestApi()
abstract class ProductRemoteDataSource {
  factory ProductRemoteDataSource(Dio dio, {String baseUrl}) =
      _ProductRemoteDataSource;

  /// Ruft die paginierte Produktliste ab
  @GET('/products')
  Future<List<ProductModel>> getProducts({
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });

  /// Ruft ein Produkt anhand seiner ID ab
  @GET('/products/{id}')
  Future<ProductModel> getProductById(@Path('id') String id);

  /// Produktsuche
  @GET('/products/search')
  Future<List<ProductModel>> searchProducts({
    @Query('q') required String query,
    @Query('category') String? category,
  });

  /// Ruft die Produkte einer Kategorie ab
  @GET('/products/category/{category}')
  Future<List<ProductModel>> getProductsByCategory(
    @Path('category') String category, {
    @Query('page') int page = 1,
    @Query('limit') int limit = 20,
  });
}
```

**Alternative ohne Retrofit (reines Dio)**:

```dart
// lib/features/products/data/datasources/product_remote_datasource.dart

import 'package:dio/dio.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interface der entfernten Datenquelle
abstract class ProductRemoteDataSource {
  Future<List<ProductModel>> getProducts({int page = 1, int limit = 20});
  Future<ProductModel> getProductById(String id);
  Future<List<ProductModel>> searchProducts({
    required String query,
    String? category,
  });
  Future<List<ProductModel>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  });
}

/// Implementierung mit Dio
class ProductRemoteDataSourceImpl implements ProductRemoteDataSource {
  final Dio dio;

  ProductRemoteDataSourceImpl({required this.dio});

  @override
  Future<List<ProductModel>> getProducts({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await dio.get(
        '/products',
        queryParameters: {'page': page, 'limit': limit},
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = response.data['data'] ?? response.data;
        return data.map((json) => ProductModel.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to load products');
      }
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    } catch (e) {
      throw ServerException('Unexpected error: $e');
    }
  }

  @override
  Future<ProductModel> getProductById(String id) async {
    try {
      final response = await dio.get('/products/$id');

      if (response.statusCode == 200) {
        return ProductModel.fromJson(response.data);
      } else {
        throw ServerException('Product not found');
      }
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    }
  }

  @override
  Future<List<ProductModel>> searchProducts({
    required String query,
    String? category,
  }) async {
    try {
      final response = await dio.get(
        '/products/search',
        queryParameters: {
          'q': query,
          if (category != null) 'category': category,
        },
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = response.data['data'] ?? response.data;
        return data.map((json) => ProductModel.fromJson(json)).toList();
      } else {
        throw ServerException('Search failed');
      }
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    }
  }

  @override
  Future<List<ProductModel>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await dio.get(
        '/products/category/$category',
        queryParameters: {'page': page, 'limit': limit},
      );
      final List<dynamic> data = response.data['data'] ?? response.data;
      return data.map((json) => ProductModel.fromJson(json)).toList();
    } on DioException catch (e) {
      throw ServerException(_handleDioError(e));
    }
  }

  String _handleDioError(DioException e) {
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Connection timeout';
      case DioExceptionType.badResponse:
        return 'Server error: ${e.response?.statusCode}';
      case DioExceptionType.cancel:
        return 'Request cancelled';
      default:
        return 'Network error';
    }
  }
}
```

#### Local Data Source (Cache)

```dart
// lib/features/products/data/datasources/product_local_datasource.dart

import 'package:hive_ce/hive_ce.dart';
import '../../../../core/errors/exceptions.dart';
import '../models/product_model.dart';

/// Interface der lokalen Datenquelle
abstract class ProductLocalDataSource {
  Future<List<ProductModel>> getCachedProducts();
  Future<void> cacheProducts(List<ProductModel> products);
  Future<ProductModel> getCachedProduct(String id);
  Future<void> cacheProduct(ProductModel product);
  Future<void> clearCache();
}

/// Implementierung mit Hive: Produkte als JSON-Maps gespeichert (ohne TypeAdapter)
class ProductLocalDataSourceImpl implements ProductLocalDataSource {
  final Box<Map<dynamic, dynamic>> productBox;

  ProductLocalDataSourceImpl({required this.productBox});

  ProductModel _decode(Map<dynamic, dynamic> json) =>
      ProductModel.fromJson(Map<String, dynamic>.from(json));

  @override
  Future<List<ProductModel>> getCachedProducts() async {
    try {
      return productBox.values.map(_decode).toList();
    } catch (e) {
      throw CacheException('Failed to get cached products: $e');
    }
  }

  @override
  Future<void> cacheProducts(List<ProductModel> products) async {
    try {
      // Leeren und neu zwischenspeichern
      await productBox.clear();
      await productBox.putAll({
        for (final product in products) product.id: product.toJson(),
      });
    } catch (e) {
      throw CacheException('Failed to cache products: $e');
    }
  }

  @override
  Future<ProductModel> getCachedProduct(String id) async {
    final json = productBox.get(id);
    if (json == null) {
      throw CacheException('Product not found in cache');
    }
    return _decode(json);
  }

  @override
  Future<void> cacheProduct(ProductModel product) async {
    try {
      await productBox.put(product.id, product.toJson());
    } catch (e) {
      throw CacheException('Failed to cache product: $e');
    }
  }

  @override
  Future<void> clearCache() async {
    try {
      await productBox.clear();
    } catch (e) {
      throw CacheException('Failed to clear cache: $e');
    }
  }
}
```

### 3. Implementierung des Repository

**Rolle**: Data Sources orchestrieren und das Domain-Interface implementieren.

**Verantwortlichkeiten**:
- Je nach Kontext zwischen remote und lokal wählen
- Den Cache verwalten
- Exceptions auf Failures abbilden
- Models in Entities umwandeln

```dart
// lib/features/products/data/repositories/product_repository_impl.dart

import 'package:fpdart/fpdart.dart';
import '../../../../core/errors/exceptions.dart';
import '../../../../core/errors/failures.dart';
import '../../../../core/network/network_info.dart';
import '../../domain/entities/product.dart';
import '../../domain/repositories/product_repository.dart';
import '../datasources/product_local_datasource.dart';
import '../datasources/product_remote_datasource.dart';

/// Implementierung des Produkt-Repository.
///
/// Orchestriert die entfernte und die lokale Datenquelle,
/// verwaltet den Cache und die Offline-first-Strategien.
class ProductRepositoryImpl implements ProductRepository {
  final ProductRemoteDataSource remoteDataSource;
  final ProductLocalDataSource localDataSource;
  final NetworkInfo networkInfo;

  ProductRepositoryImpl({
    required this.remoteDataSource,
    required this.localDataSource,
    required this.networkInfo,
  });

  @override
  Future<Either<Failure, List<Product>>> getProducts({
    int page = 1,
    int limit = 20,
  }) async {
    if (await networkInfo.isConnected) {
      // Online: von der API abrufen und zwischenspeichern
      try {
        final remoteProducts = await remoteDataSource.getProducts(
          page: page,
          limit: limit,
        );

        // Nur die erste Seite zwischenspeichern
        if (page == 1) {
          await localDataSource.cacheProducts(remoteProducts);
        }

        // Models in Entities umwandeln
        final products = remoteProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      } catch (e) {
        return Left(ServerFailure('Unexpected error: $e'));
      }
    } else {
      // Offline: aus dem Cache lesen
      try {
        final cachedProducts = await localDataSource.getCachedProducts();

        if (cachedProducts.isEmpty) {
          return const Left(
            CacheFailure('No cached data available offline'),
          );
        }

        final products = cachedProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on CacheException catch (e) {
        return Left(CacheFailure(e.message));
      }
    }
  }

  @override
  Future<Either<Failure, Product>> getProductById(String id) async {
    if (await networkInfo.isConnected) {
      try {
        final remoteProduct = await remoteDataSource.getProductById(id);

        // Produkt zwischenspeichern
        await localDataSource.cacheProduct(remoteProduct);

        return Right(remoteProduct.toEntity());
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      }
    } else {
      try {
        final cachedProduct = await localDataSource.getCachedProduct(id);
        return Right(cachedProduct.toEntity());
      } on CacheException catch (e) {
        return Left(CacheFailure(e.message));
      }
    }
  }

  @override
  Future<Either<Failure, List<Product>>> searchProducts({
    required String query,
    String? category,
  }) async {
    // Die Suche benötigt eine Verbindung
    if (!await networkInfo.isConnected) {
      return const Left(NetworkFailure('No internet connection'));
    }

    try {
      final results = await remoteDataSource.searchProducts(
        query: query,
        category: category,
      );

      final products = results.map((model) => model.toEntity()).toList();

      return Right(products);
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    }
  }

  @override
  Future<Either<Failure, List<Product>>> getProductsByCategory(
    String category, {
    int page = 1,
    int limit = 20,
  }) async {
    if (await networkInfo.isConnected) {
      try {
        final remoteProducts = await remoteDataSource.getProductsByCategory(
          category,
          page: page,
          limit: limit,
        );

        final products = remoteProducts.map((model) => model.toEntity()).toList();

        return Right(products);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      }
    } else {
      // Fallback: den lokalen Cache filtern
      try {
        final cachedProducts = await localDataSource.getCachedProducts();

        final filteredProducts = cachedProducts
            .where((p) => p.category == category)
            .map((model) => model.toEntity())
            .toList();

        return Right(filteredProducts);
      } on CacheException catch (e) {
        return Left(CacheFailure(e.message));
      }
    }
  }
}
```

---

## PRESENTATION-Schicht: Benutzeroberfläche

### 1. State Management mit BLoC

**BLoC-Pattern (Business Logic Component)**:
- Geschäftslogik von der UI trennen
- Events → BLoC → States
- Einfach zu testen

#### Events

```dart
// lib/features/products/presentation/bloc/product_list/product_list_event.dart

import 'dart:async';

import 'package:equatable/equatable.dart';

abstract class ProductListEvent extends Equatable {
  const ProductListEvent();

  @override
  List<Object?> get props => [];
}

/// Anforderung zum Laden der Produkte
class LoadProducts extends ProductListEvent {
  final int page;

  const LoadProducts({this.page = 1});

  @override
  List<Object?> get props => [page];
}

/// Anforderung zum Aktualisieren (pull-to-refresh)
class RefreshProducts extends ProductListEvent {
  /// Wird nach dem Aktualisieren abgeschlossen, auch ohne Änderung der Liste
  final Completer<void> completer;

  const RefreshProducts(this.completer);

  @override
  List<Object?> get props => [completer];
}

/// Laden der nächsten Seite (Paginierung)
class LoadMoreProducts extends ProductListEvent {
  const LoadMoreProducts();
}

/// Filtern nach Kategorie
class FilterByCategory extends ProductListEvent {
  final String category;

  const FilterByCategory(this.category);

  @override
  List<Object?> get props => [category];
}

/// Produktsuche
class SearchProductsRequested extends ProductListEvent {
  final String query;

  const SearchProductsRequested(this.query);

  @override
  List<Object?> get props => [query];
}
```

#### States

```dart
// lib/features/products/presentation/bloc/product_list/product_list_state.dart

import 'package:equatable/equatable.dart';
import '../../../domain/entities/product.dart';

abstract class ProductListState extends Equatable {
  const ProductListState();

  @override
  List<Object?> get props => [];
}

/// Ausgangszustand
class ProductListInitial extends ProductListState {}

/// Wird geladen
class ProductListLoading extends ProductListState {}

/// Produkte erfolgreich geladen
class ProductListLoaded extends ProductListState {
  final List<Product> products;
  final int currentPage;
  final bool hasReachedMax;

  const ProductListLoaded({
    required this.products,
    this.currentPage = 1,
    this.hasReachedMax = false,
  });

  @override
  List<Object?> get props => [products, currentPage, hasReachedMax];

  /// CopyWith für Änderungen
  ProductListLoaded copyWith({
    List<Product>? products,
    int? currentPage,
    bool? hasReachedMax,
  }) {
    return ProductListLoaded(
      products: products ?? this.products,
      currentPage: currentPage ?? this.currentPage,
      hasReachedMax: hasReachedMax ?? this.hasReachedMax,
    );
  }
}

/// Weitere Produkte werden geladen (Paginierung)
class ProductListLoadingMore extends ProductListState {
  final List<Product> currentProducts;

  const ProductListLoadingMore(this.currentProducts);

  @override
  List<Object?> get props => [currentProducts];
}

/// Fehler beim Laden
class ProductListError extends ProductListState {
  final String message;

  const ProductListError(this.message);

  @override
  List<Object?> get props => [message];
}
```

#### BLoC

```dart
// lib/features/products/presentation/bloc/product_list/product_list_bloc.dart

import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../domain/usecases/get_products.dart';
import '../../../domain/usecases/search_products.dart';
import 'product_list_event.dart';
import 'product_list_state.dart';

class ProductListBloc extends Bloc<ProductListEvent, ProductListState> {
  final GetProducts getProducts;
  final SearchProducts searchProductsUseCase;

  ProductListBloc({
    required this.getProducts,
    required this.searchProductsUseCase,
  }) : super(ProductListInitial()) {
    on<LoadProducts>(_onLoadProducts);
    on<RefreshProducts>(_onRefreshProducts);
    on<LoadMoreProducts>(_onLoadMoreProducts);
    on<SearchProductsRequested>(_onSearchProducts);
  }

  Future<void> _onLoadProducts(
    LoadProducts event,
    Emitter<ProductListState> emit,
  ) async {
    emit(ProductListLoading());

    final result = await getProducts(page: event.page, limit: 20);

    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (products) => emit(ProductListLoaded(
        products: products,
        currentPage: event.page,
        hasReachedMax: products.length < 20,
      )),
    );
  }

  Future<void> _onRefreshProducts(
    RefreshProducts event,
    Emitter<ProductListState> emit,
  ) async {
    // Die erste Seite neu laden
    final result = await getProducts(page: 1, limit: 20);

    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (products) => emit(ProductListLoaded(
        products: products,
        currentPage: 1,
        hasReachedMax: products.length < 20,
      )),
    );
    event.completer.complete();
  }

  Future<void> _onLoadMoreProducts(
    LoadMoreProducts event,
    Emitter<ProductListState> emit,
  ) async {
    final currentState = state;

    if (currentState is ProductListLoaded && !currentState.hasReachedMax) {
      // Signalisieren, dass weitere Produkte geladen werden
      emit(ProductListLoadingMore(currentState.products));

      final nextPage = currentState.currentPage + 1;
      final result = await getProducts(page: nextPage, limit: 20);

      result.fold(
        (failure) => emit(ProductListError(failure.message)),
        (newProducts) {
          // Mit den vorhandenen Produkten zusammenführen
          final allProducts = List.of(currentState.products)
            ..addAll(newProducts);

          emit(ProductListLoaded(
            products: allProducts,
            currentPage: nextPage,
            hasReachedMax: newProducts.length < 20,
          ));
        },
      );
    }
  }

  Future<void> _onSearchProducts(
    SearchProductsRequested event,
    Emitter<ProductListState> emit,
  ) async {
    emit(ProductListLoading());

    final result = await searchProductsUseCase(
      SearchProductsParams(query: event.query),
    );

    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (products) => emit(ProductListLoaded(
        products: products,
        currentPage: 1,
        hasReachedMax: true, // Keine Paginierung bei der Suche
      )),
    );
  }
}
```

### 2. Pages (Bildschirme)

```dart
// lib/features/products/presentation/pages/product_list_page.dart

import 'dart:async';

import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';
import '../../../../dependency_injection.dart';
import '../bloc/product_list/product_list_bloc.dart';
import '../bloc/product_list/product_list_event.dart';
import '../bloc/product_list/product_list_state.dart';
import '../widgets/product_grid.dart';
import '../widgets/product_search_bar.dart';

class ProductListPage extends StatelessWidget {
  const ProductListPage({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      // Den BLoC per Dependency Injection erzeugen
      create: (_) => getIt<ProductListBloc>()..add(const LoadProducts()),
      child: const ProductListView(),
    );
  }
}

class ProductListView extends StatefulWidget {
  const ProductListView({super.key});

  @override
  State<ProductListView> createState() => _ProductListViewState();
}

class _ProductListViewState extends State<ProductListView> {
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_isBottom) {
      context.read<ProductListBloc>().add(const LoadMoreProducts());
    }
  }

  bool get _isBottom {
    if (!_scrollController.hasClients) return false;
    final maxScroll = _scrollController.position.maxScrollExtent;
    final currentScroll = _scrollController.offset;
    return currentScroll >= (maxScroll * 0.9);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Products'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(60),
          child: ProductSearchBar(
            onSearch: (query) {
              context
                  .read<ProductListBloc>()
                  .add(SearchProductsRequested(query));
            },
          ),
        ),
      ),
      body: BlocBuilder<ProductListBloc, ProductListState>(
        builder: (context, state) {
          if (state is ProductListLoading) {
            return const Center(child: CircularProgressIndicator());
          }

          if (state is ProductListError) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.error_outline, size: 64, color: Colors.red),
                  const SizedBox(height: 16),
                  Text(state.message),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: () {
                      context.read<ProductListBloc>().add(const LoadProducts());
                    },
                    child: const Text('Retry'),
                  ),
                ],
              ),
            );
          }

          if (state is ProductListLoaded || state is ProductListLoadingMore) {
            final products = state is ProductListLoaded
                ? state.products
                : (state as ProductListLoadingMore).currentProducts;

            return RefreshIndicator(
              onRefresh: () {
                final completer = Completer<void>();
                context.read<ProductListBloc>().add(RefreshProducts(completer));
                // Die Ladeanzeige bleibt, bis der BLoC die Aktualisierung abgeschlossen hat
                return completer.future;
              },
              child: Column(
                children: [
                  Expanded(
                    child: ProductGrid(
                      products: products,
                      scrollController: _scrollController,
                    ),
                  ),
                  if (state is ProductListLoadingMore)
                    const Padding(
                      padding: EdgeInsets.all(8.0),
                      child: CircularProgressIndicator(),
                    ),
                ],
              ),
            );
          }

          return const Center(child: Text('No products'));
        },
      ),
    );
  }
}
```

### 3. Wiederverwendbare Widgets

```dart
// lib/features/products/presentation/widgets/product_card.dart

import 'package:cached_network_image/cached_network_image.dart';
import 'package:material_ui/material_ui.dart';
import '../../domain/entities/product.dart';

class ProductCard extends StatelessWidget {
  const ProductCard({
    super.key,
    required this.product,
    this.onTap,
  });

  final Product product;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Bild
            Expanded(
              child: Hero(
                tag: 'product-${product.id}',
                child: CachedNetworkImage(
                  imageUrl: product.imageUrl,
                  fit: BoxFit.cover,
                  width: double.infinity,
                  placeholder: (context, url) => const Center(
                    child: CircularProgressIndicator(),
                  ),
                  errorWidget: (context, url, error) => const Icon(Icons.error),
                ),
              ),
            ),

            // Informationen
            Padding(
              padding: const EdgeInsets.all(8.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.name,
                    style: Theme.of(context).textTheme.titleMedium,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    product.formattedPrice,
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          color: Theme.of(context).colorScheme.primary,
                          fontWeight: FontWeight.bold,
                        ),
                  ),
                  if (product.isLowStock) ...[
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.orange.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Only ${product.stock} left',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.orange.shade900,
                        ),
                      ),
                    ),
                  ],
                  if (!product.isInStock) ...[
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.red.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Out of stock',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.red.shade900,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
```

---

## Dependency Injection mit get_it

```dart
// lib/dependency_injection.dart

import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:hive_ce/hive_ce.dart';
import 'package:internet_connection_checker/internet_connection_checker.dart';

import 'core/network/network_info.dart';
import 'features/products/data/datasources/product_local_datasource.dart';
import 'features/products/data/datasources/product_remote_datasource.dart';
import 'features/products/data/repositories/product_repository_impl.dart';
import 'features/products/domain/repositories/product_repository.dart';
import 'features/products/domain/usecases/get_products.dart';
import 'features/products/domain/usecases/search_products.dart';
import 'features/products/presentation/bloc/product_list/product_list_bloc.dart';

final getIt = GetIt.instance;

/// Konfiguriert alle Abhängigkeiten
Future<void> configureDependencies() async {
  // ===== CORE =====

  // Netzwerk
  getIt.registerLazySingleton<Dio>(() => createDio());
  getIt.registerLazySingleton<InternetConnectionChecker>(
    InternetConnectionChecker.createInstance,
  );
  getIt.registerLazySingleton<NetworkInfo>(
    () => NetworkInfoImpl(getIt()),
  );

  // ===== FEATURE PRODUKTE =====

  // Data Sources
  final productBox = await Hive.openBox<Map<dynamic, dynamic>>('products');

  getIt.registerLazySingleton<ProductLocalDataSource>(
    () => ProductLocalDataSourceImpl(productBox: productBox),
  );

  getIt.registerLazySingleton<ProductRemoteDataSource>(
    () => ProductRemoteDataSource(getIt<Dio>()),
  );

  // Repository
  getIt.registerLazySingleton<ProductRepository>(
    () => ProductRepositoryImpl(
      remoteDataSource: getIt(),
      localDataSource: getIt(),
      networkInfo: getIt(),
    ),
  );

  // Use Cases
  getIt.registerLazySingleton(() => GetProducts(getIt()));
  getIt.registerLazySingleton(() => SearchProducts(getIt()));

  // BLoC
  getIt.registerFactory(
    () => ProductListBloc(
      getProducts: getIt(),
      searchProductsUseCase: getIt(),
    ),
  );
}

Dio createDio() {
  final dio = Dio(
    BaseOptions(
      baseUrl: 'https://api.example.com/v1',
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  );

  // Interceptors
  dio.interceptors.add(LogInterceptor(
    requestBody: true,
    responseBody: true,
  ));

  return dio;
}
```

**Alternative mit injectable** (Codegenerierung):

```yaml
# pubspec.yaml
dependencies:
  get_it: ^9.3.0
  injectable: ^3.0.0

dev_dependencies:
  injectable_generator: ^3.1.3
  build_runner: ^2.16.2
```

```dart
// lib/dependency_injection.dart
import 'package:get_it/get_it.dart';
import 'package:injectable/injectable.dart';

import 'dependency_injection.config.dart';

final getIt = GetIt.instance;

@InjectableInit()
Future<void> configureDependencies() async => getIt.init();

// In Ihren Klassen (jede Abhängigkeit auf dieselbe Weise annotieren):
@lazySingleton
class ProductRepositoryImpl implements ProductRepository {
  final ProductRemoteDataSource remoteDataSource;
  final ProductLocalDataSource localDataSource;
  final NetworkInfo networkInfo;

  ProductRepositoryImpl({
    required this.remoteDataSource,
    required this.localDataSource,
    required this.networkInfo,
  });

  // ... Implementierung
}
```

---

## Übersicht der Verantwortlichkeiten

```
┌─────────────────────────────────────────────────────────┐
│ PRESENTATION                                            │
├─────────────────────────────────────────────────────────┤
│ - Die UI anzeigen                                       │
│ - Benutzerinteraktionen verarbeiten                    │
│ - Events an den BLoC senden                            │
│ - States beobachten und die UI neu aufbauen            │
│ - Navigation                                            │
│                                                         │
│ DARF NICHT:                                             │
│ - Geschäftslogik enthalten                             │
│ - Direkt auf Data Sources zugreifen                    │
│ - HTTP-Aufrufe ausführen                               │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DOMAIN                                                  │
├─────────────────────────────────────────────────────────┤
│ - Die Geschäftsentitäten definieren                    │
│ - Die Geschäftslogik in Use Cases kapseln             │
│ - Die Verträge (Interfaces) definieren                 │
│ - Fachliche Validierungen                               │
│                                                         │
│ DARF NICHT:                                             │
│ - Von Flutter/Dart:ui abhängen                         │
│ - Die Implementierung der Repositories kennen          │
│ - Die JSON-Serialisierung übernehmen                   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ DATA                                                    │
├─────────────────────────────────────────────────────────┤
│ - Die Repositories implementieren                      │
│ - Datenquellen verwalten (API, DB, Cache)             │
│ - Daten mappen (JSON ↔ Models ↔ Entities)             │
│ - Cache und Synchronisierung verwalten                 │
│ - Exceptions in Failures umwandeln                     │
│                                                         │
│ DARF NICHT:                                             │
│ - Geschäftslogik enthalten                             │
│ - Die Präsentationsschicht kennen                      │
└─────────────────────────────────────────────────────────┘
```

---

*Diese Architektur sorgt für eine klare Trennung der Verantwortlichkeiten, erleichtert das Testen und ermöglicht eine schrittweise Weiterentwicklung des Codes.*
