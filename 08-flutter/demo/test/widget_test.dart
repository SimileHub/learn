import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:habit_flutter/main.dart';

void main() {
  testWidgets('renders seeded habits and toggles one', (tester) async {
    await tester.pumpWidget(const HabitApp());

    expect(find.text('今日习惯'), findsOneWidget);
    expect(find.text('阅读 20 分钟'), findsOneWidget);

    await tester.tap(find.byType(Checkbox).first);
    await tester.pump();

    expect(find.text('已完成'), findsWidgets);
  });

  testWidgets('opens the add habit dialog', (tester) async {
    await tester.pumpWidget(const HabitApp());

    await tester.tap(find.byType(FloatingActionButton));
    await tester.pumpAndSettle();

    expect(find.text('添加习惯'), findsWidgets);
    expect(find.byType(TextField), findsOneWidget);
  });
}
