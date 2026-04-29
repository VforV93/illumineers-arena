import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Pep Talk\ When you play this character, chosen character gains <Challenger> +2 this turn.

export default class MrsIncredibleHelenParr extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '179_WIL',
            internalName: 'mrs. incredible_helen parr',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Pep Talk] When you play this character, chosen character gains <Challenger> +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                })),
            },
        });
    }
}
