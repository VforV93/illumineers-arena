import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU ARE A DISGRACE! Whenever this character challenges another character, each opponent loses 1 lore.
// flavor_text: Who spit in her bean curd? —Grandmother Fa

export default class TheMatchmakerUnforgivingExpert extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_ARI',
            internalName: 'the matchmaker_unforgiving expert',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[YOU ARE A DISGRACE!] Whenever this character challenges another character, each opponent loses 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source && event.attack.targets?.some((t) => t.isCharacter())
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent
            }))
        });
    }
}
