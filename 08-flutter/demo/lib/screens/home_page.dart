import 'package:flutter/material.dart';

import '../models/habit.dart';
import '../widgets/habit_tile.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final List<Habit> _habits = [
    const Habit(id: 'read', name: '阅读 20 分钟'),
    const Habit(id: 'walk', name: '散步 6000 步', done: true),
    const Habit(id: 'code', name: '写一段代码'),
  ];

  int get _doneCount => _habits.where((habit) => habit.done).length;

  double get _progress => _habits.isEmpty ? 0 : _doneCount / _habits.length;

  void _toggle(int index) {
    setState(() {
      _habits[index] = _habits[index].copyWith(done: !_habits[index].done);
    });
  }

  void _remove(int index) {
    final removed = _habits[index];
    setState(() => _habits.removeAt(index));

    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text('已删除「${removed.name}」'),
          action: SnackBarAction(
            label: '撤销',
            onPressed: () {
              setState(() => _habits.insert(index, removed));
            },
          ),
        ),
      );
  }

  Future<void> _addHabit() async {
    final controller = TextEditingController();
    final name = await showDialog<String>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('添加习惯'),
        content: TextField(
          controller: controller,
          autofocus: true,
          maxLength: 24,
          textInputAction: TextInputAction.done,
          decoration: const InputDecoration(
            hintText: '例如：喝够八杯水',
            border: OutlineInputBorder(),
          ),
          onSubmitted: (value) => Navigator.pop(dialogContext, value),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('取消'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(dialogContext, controller.text),
            child: const Text('添加'),
          ),
        ],
      ),
    );
    controller.dispose();

    if (!mounted) return;
    final trimmed = name?.trim() ?? '';
    if (trimmed.isEmpty) return;

    setState(() {
      _habits.add(
        Habit(
          id: DateTime.now().microsecondsSinceEpoch.toString(),
          name: trimmed,
        ),
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;

    return Scaffold(
      appBar: AppBar(
        title: const Text('今日习惯'),
        backgroundColor: Colors.transparent,
        surfaceTintColor: Colors.transparent,
        actions: [
          IconButton(
            tooltip: '添加习惯',
            onPressed: _addHabit,
            icon: const Icon(Icons.add),
          ),
        ],
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 110),
          children: [
            Text(
              '今天，\n想坚持什么？',
              style: Theme.of(context).textTheme.displaySmall?.copyWith(
                    fontWeight: FontWeight.w800,
                    height: 1.12,
                    letterSpacing: -1.2,
                  ),
            ),
            const SizedBox(height: 18),
            Text(
              '$_doneCount / ${_habits.length} 已完成',
              style: TextStyle(color: scheme.onSurfaceVariant),
            ),
            const SizedBox(height: 8),
            ClipRRect(
              borderRadius: BorderRadius.circular(999),
              child: LinearProgressIndicator(
                value: _progress,
                minHeight: 10,
                backgroundColor: scheme.surfaceContainerHighest,
              ),
            ),
            const SizedBox(height: 26),
            ..._habits.asMap().entries.map(
                  (entry) => HabitTile(
                    habit: entry.value,
                    onToggle: () => _toggle(entry.key),
                    onDelete: () => _remove(entry.key),
                  ),
                ),
            if (_habits.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 48),
                child: Center(
                  child: Text('清单空了。加一个习惯，从今天开始。'),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _addHabit,
        icon: const Icon(Icons.add_task),
        label: const Text('添加习惯'),
      ),
    );
  }
}
