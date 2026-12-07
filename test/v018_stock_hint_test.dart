import 'dart:io';

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:pantry_app/data/household_store.dart';
import 'package:pantry_app/data/storage_backend.dart';
import 'package:pantry_app/data/store_scope.dart';
import 'package:pantry_app/models/models.dart';
import 'package:pantry_app/ui/theme.dart';
import 'package:pantry_app/ui/widgets/stock_tile.dart';

// #51: the second line of a stock row (place, eat-first, runs-out) must never
// be clipped at phone width (411 dp).

void main() {
  setUpAll(() async {
    // Real text widths: the test font is far wider than Nunito Sans.
    Future<ByteData> a(String n) async => ByteData.sublistView(File('assets/fonts/$n').readAsBytesSync());
    await (FontLoader('Nunito Sans')
          ..addFont(a('NunitoSans-Regular.ttf'))
          ..addFont(a('NunitoSans-SemiBold.ttf'))
          ..addFont(a('NunitoSans-Bold.ttf'))
          ..addFont(a('NunitoSans-ExtraBold.ttf')))
        .load();
  });

  testWidgets('no stock row clips its place, eat-first or runs-out hint at 411 dp', (tester) async {
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 2.625;
    addTearDown(tester.view.reset);
    final now = DateTime(2026, 11, 24, 9);
    final s = HouseholdStore(MemoryBackend(), clock: () => now);
    await s.load();
    final eggs = await s.addItem(name: 'Eggs', locationId: 'fridge', quantity: 12, unit: 'items', target: 12);
    await s.adjust(eggs.id, -6);
    await s.setBatches(eggs.id, [
      StockBatch(amount: 2, useBy: now.add(const Duration(days: 2))),
      StockBatch(amount: 2, useBy: now.add(const Duration(days: 16)), guessed: true),
    ]);
    final soy = await s.addItem(
      name: 'Soy sauce',
      locationId: 'pantry',
      quantity: 500,
      unit: 'ml',
      target: 500,
      packSize: 500,
    );
    await s.adjust(soy.id, -470);

    await tester.pumpWidget(
      MaterialApp(
        theme: buildTheme(Brightness.light),
        home: StoreScope(
          store: s,
          child: Scaffold(
            body: ListView(children: [for (final i in s.items) StockTile(item: i, showLocation: true)]),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    var checked = 0;
    for (final tile in find.byType(StockTile).evaluate()) {
      for (final p in find.descendant(of: find.byWidget(tile.widget), matching: find.byType(RichText)).evaluate()) {
        final r = p.renderObject! as RenderParagraph;
        expect(r.didExceedMaxLines, isFalse, reason: 'clipped: ${r.text.toPlainText()}');
        checked++;
      }
    }
    expect(checked, greaterThan(0));
  });
}
