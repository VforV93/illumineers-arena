import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EffectName, KeywordName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JiminyCricketLevelHeadedAndWise extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '62_JAF',
            internalName: 'jiminy cricket_level-headed and wise',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ENOUGH\'S ENOUGH] While this character is exerted, opposing characters with Rush enter play exerted.',
            condition: (context) => context.source.exerted === true,
            targetController: RelativePlayer.Opponent,
            targetCardTypeFilter: CardType.Character,
            targetZoneFilter: WildcardZoneName.Any,
            matchTarget: (card) => card.hasSomeKeyword(KeywordName.Rush),
            ongoingEffect: OngoingEffectBuilder.card.static(EffectName.EntersPlayExerted),
        });
    }
}
