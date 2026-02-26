import pytest
from unittest.mock import MagicMock


@pytest.fixture(autouse=True)
def mock_mongo(mocker):
    mocker.patch('mongoengine.connect', return_value=MagicMock())
