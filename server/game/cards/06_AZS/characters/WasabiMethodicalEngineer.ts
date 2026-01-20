import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, KeywordName, PhaseName, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WasabiMethodicalEngineer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '149_AZS',
            internalName: 'wasabi_methodical engineer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BLADES OF FURY] When you play this character, you may banish chosen item. Its player gains 1 lore.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Its player gains 1 lore',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 1,
                    target: ifYouDoContext.target.owner
                })
            })
        });

        registrar.addConstantAbility({
            title: '[QUICK REFLEXES] During your turn, this character gains Evasive.',
            condition: (context) => context.game.currentPhase === PhaseName.Action && context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}
