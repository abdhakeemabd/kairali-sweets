#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import subprocess
import sys
from pathlib import Path


def _ensure_local_venv():
    """Re-exec with this project's .venv Python if invoked from another venv or global Python."""
    base_dir = Path(__file__).resolve().parent
    local_venv = base_dir / ".venv"
    venv_python = (
        local_venv / "Scripts" / "python.exe"
        if os.name == "nt"
        else local_venv / "bin" / "python"
    )
    if venv_python.exists() and Path(sys.prefix).resolve() != local_venv.resolve():
        env = os.environ.copy()
        env["VIRTUAL_ENV"] = str(local_venv)
        env.pop("PYTHONHOME", None)
        raise SystemExit(
            subprocess.call([str(venv_python), __file__, *sys.argv[1:]], env=env)
        )


def main():
    """Run administrative tasks."""
    _ensure_local_venv()
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
