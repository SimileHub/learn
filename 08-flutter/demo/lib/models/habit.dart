class Habit {
  const Habit({
    required this.id,
    required this.name,
    this.done = false,
  });

  final String id;
  final String name;
  final bool done;

  Habit copyWith({bool? done}) {
    return Habit(
      id: id,
      name: name,
      done: done ?? this.done,
    );
  }
}
