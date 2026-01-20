import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RhinoOneSixteenthWolf extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '15_JAF',
            internalName: 'rhino_one-sixteenth wolf'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TINY HOWL] When you play this character, chosen opposing character gets -1<STRENGTH> until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            })
        });
    }
}
