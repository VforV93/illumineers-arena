import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FIND IT! Whenever this character quests, your other Alien characters get +1 <LORE> this turn.
// flavor_text: I want an expert on this planet in here now!

export default class GrandCouncilwomanFederationLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_AZS',
            internalName: 'grand councilwoman_federation leader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[FIND IT!] Whenever this character quests, your other Alien characters get +1 <LORE> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters().filter(
                    (card) => card !== context.source && card.hasSomeSubtype(Subtype.Alien)
                ),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });
    }
}
