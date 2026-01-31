import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class StitchNaughtyExperiment extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '70_WSP',
            internalName: 'stitch_naughty experiment'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[I DARE YOU!] <EXERT> — Chosen opposing character gains Reckless until the start of your next turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                })
            }
        });
    }
}
