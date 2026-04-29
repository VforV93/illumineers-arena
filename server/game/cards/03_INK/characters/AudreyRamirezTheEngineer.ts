import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) SPARE PARTS Whenever this character quests, ready one of your items.
// flavor_text: How'd you break this thing, anyway?

export default class AudreyRamirezTheEngineer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '137_INK',
            internalName: 'audrey ramirez_the engineer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SPARE PARTS] Whenever this character quests, ready one of your items.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                cardCondition: (card, context) => card.controller === context.source.controller,
                immediateEffect: AbilityHelper.immediateEffects.ready(),
            },
        });
    }
}
