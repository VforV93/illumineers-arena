import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MY TEETH ARE SHARPER Whenever this character quests while at a location, you may deal 1 damage to chosen character.
// flavor_text: Soon the bells will ring in the sound of your doom!

export default class ThaddeusEKlangMetallicLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_INK',
            internalName: 'thaddeus e. klang_metallic leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MY TEETH ARE SHARPER] Whenever this character quests while at a location, you may deal 1 damage to chosen character.',
            when: {
                onQuest: (event, context) =>
                    event.card === context.source &&
                    context.source.isInAnyLocation(),
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
