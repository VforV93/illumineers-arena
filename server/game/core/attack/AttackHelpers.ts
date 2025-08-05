import { InitiateAttackSystem, type IInitiateAttackProperties } from '../../gameSystems/InitiateAttackSystem';
import type { CharactersDefeatedThisPhaseWatcher } from '../../stateWatchers/CharactersDefeatedThisPhaseWatcher';
import type { Attack } from './Attack';

export function defenderWasDefeated(attack: Attack, watcher: CharactersDefeatedThisPhaseWatcher): boolean {
    const unitTargets = attack.getAllTargets().filter((target) => target.isCharacter()); // TODO: forse anche location?
    return unitTargets.length > 0 && unitTargets.some((target) => watcher.wasDefeatedThisPhase(target, attack.targetInPlayMap.get(target)));
}

export function addInitiateAttackProperties(properties): void {
    if (!properties.initiateAttack) {
        return;
    }

    properties.targetResolver = {
        immediateEffect: new InitiateAttackSystem((context) => getProperties(properties, context))
    };
}

function getProperties(properties, context): IInitiateAttackProperties {
    if (typeof properties.initiateAttack === 'function') {
        return properties.initiateAttack(context);
    }
    return properties.initiateAttack;
}
