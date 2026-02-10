import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MarshmallowCrankyClimber extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '53_WSP',
            internalName: 'marshmallow_cranky climber'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ICY BLAST] Whenever this character quests, each opponent can\'t ready more than 1 of their characters at the start of their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.playerLastingEffectUntilEndReadyPhaseOfTargetNextTurn((context) => ({
                target: context.player.opponent,
                effect: AbilityHelper.ongoingEffects.setMaxCharactersToReadyDuringRegroup(1)
            }))
        });
    }
}
