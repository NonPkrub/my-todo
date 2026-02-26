from .settings import *
import mongoengine

# Disconnect and reconnect with mongomock for testing
mongoengine.disconnect()
mongoengine.connect('testdb', host='mongomock://localhost')

CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels.layers.InMemoryChannelLayer',
    },
}
