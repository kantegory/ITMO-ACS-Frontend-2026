# Learn Git Branching

Команды для учебного терминала. Каждый блок начинается с исходного состояния соответствующего урока. Имена C2, C3 и другие обозначают коммиты в симуляторе. Команда git fakeTeamwork имитирует работу коллеги и существует только в тренажёре.

## Основы

### intro1

```text
git commit
git commit
```

### intro2

```text
git checkout -b bugFix
```

### intro3

```text
git checkout -b bugFix
git commit
git checkout main
git commit
git merge bugFix
```

### intro4

```text
git checkout -b bugFix
git commit
git checkout main
git commit
git checkout bugFix
git rebase main
```

## Удалённые репозитории

### remote1

```text
git clone
```

### remote2

```text
git commit
git checkout o/main
git commit
```

### remote3

```text
git fetch
```

### remote4

```text
git pull
```

### remote5

```text
git clone
git fakeTeamwork main 2
git commit
git fetch
git merge o/main
```

### remote6

```text
git commit
git commit
git push
```

### remote7

```text
git clone
git fakeTeamwork
git commit
git pull --rebase
git push
```

### remote8

```text
git checkout -b feature
git branch -f main o/main
git push origin feature
```

## Продвинутые операции

### remoteAdvanced1

```text
git fetch
git rebase o/main side1
git rebase side1 side2
git rebase side2 side3
git checkout main
git merge side3
git push
```

### remoteAdvanced2

```text
git checkout main
git pull
git merge side1
git merge side2
git merge side3
git push
```

### remoteAdvanced3

```text
git checkout -b side o/main
git commit
git pull --rebase
git push
```

### remoteAdvanced4

```text
git push origin main
git push origin foo
```

### remoteAdvanced5

```text
git push origin foo:main
git push origin main^:foo
```

### remoteAdvanced6

```text
git fetch origin C6:main
git fetch origin C3:foo
git checkout foo
git merge main
```

### remoteAdvanced7

```text
git push origin :foo
git fetch origin :bar
```

### remoteAdvanced8

```text
git pull origin C3:foo
git pull origin C2:side
```
