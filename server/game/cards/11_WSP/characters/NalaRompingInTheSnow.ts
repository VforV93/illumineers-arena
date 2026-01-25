import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class NalaRompingInTheSnow extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '35_WSP',
            internalName: 'nala_romping in the snow',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PLAYFUL SLIDE] When you play this character, chosen character of yours gains Evasive until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                })
            }
        });
    }
}

